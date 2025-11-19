"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
let OrdersService = class OrdersService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async create(userId, data) {
        let totalAmount = 0;
        const orderItems = [];
        for (const item of data.items) {
            const product = await this.prisma.product.findUnique({
                where: { id: item.productId },
                include: { inventory: true }
            });
            if (!product || !product.isAvailable) {
                throw new common_1.BadRequestException(`Product ${item.productId} is not available`);
            }
            if (product.storeId !== data.storeId) {
                throw new common_1.BadRequestException(`Product ${item.productId} does not belong to the specified store`);
            }
            if (!product.inventory || product.inventory.stockQuantity < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for product ${product.name}`);
            }
            orderItems.push({
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: product.price
            });
            totalAmount += product.price * item.quantity;
        }
        return this.prisma.$transaction(async (tx) => {
            const order = await tx.order.create({
                data: {
                    userId,
                    storeId: data.storeId,
                    totalAmount,
                    shippingAddress: data.shippingAddress,
                    status: client_1.OrderStatus.PENDING,
                    items: {
                        create: orderItems
                    }
                },
                include: {
                    items: {
                        include: {
                            product: {
                                include: {
                                    images: { where: { isThumbnail: true }, take: 1 }
                                }
                            }
                        }
                    },
                    store: true
                }
            });
            for (const item of orderItems) {
                await tx.inventory.update({
                    where: { productId: item.productId },
                    data: {
                        reservedQuantity: { increment: item.quantity }
                    }
                });
            }
            return order;
        });
    }
    async findUserOrders(userId) {
        return this.prisma.order.findMany({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                images: { where: { isThumbnail: true }, take: 1 }
                            }
                        }
                    }
                },
                store: { select: { name: true, location: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findOne(orderId, userId, userRole) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: {
                    include: {
                        product: {
                            include: {
                                images: true,
                                category: true
                            }
                        }
                    }
                },
                store: true,
                user: { select: { email: true, firstName: true, lastName: true } }
            }
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (userRole === client_1.UserRole.CUSTOMER && order.userId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized');
        }
        if (userRole === client_1.UserRole.STORE_OWNER) {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                include: { ownedStore: true }
            });
            if (!user?.ownedStore || order.storeId !== user.ownedStore.id) {
                throw new common_1.ForbiddenException('Unauthorized');
            }
        }
        return order;
    }
    async findStoreOrders(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { ownedStore: true }
        });
        if (!user?.ownedStore) {
            throw new common_1.ForbiddenException('Store not found');
        }
        return this.prisma.order.findMany({
            where: { storeId: user.ownedStore.id },
            include: {
                items: {
                    include: {
                        product: true
                    }
                },
                user: { select: { email: true, firstName: true, lastName: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async updateStatus(orderId, userId, userRole, newStatus) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: { items: true }
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (userRole === client_1.UserRole.STORE_OWNER) {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                include: { ownedStore: true }
            });
            if (!user?.ownedStore || order.storeId !== user.ownedStore.id) {
                throw new common_1.ForbiddenException('Unauthorized');
            }
        }
        return this.prisma.$transaction(async (tx) => {
            if (newStatus === client_1.OrderStatus.CANCELED && order.status !== client_1.OrderStatus.CANCELED) {
                for (const item of order.items) {
                    await tx.inventory.update({
                        where: { productId: item.productId },
                        data: {
                            reservedQuantity: { decrement: item.quantity }
                        }
                    });
                }
            }
            if (newStatus === client_1.OrderStatus.DELIVERED && order.status !== client_1.OrderStatus.DELIVERED) {
                for (const item of order.items) {
                    await tx.inventory.update({
                        where: { productId: item.productId },
                        data: {
                            stockQuantity: { decrement: item.quantity },
                            reservedQuantity: { decrement: item.quantity }
                        }
                    });
                }
            }
            return tx.order.update({
                where: { id: orderId },
                data: { status: newStatus },
                include: {
                    items: {
                        include: { product: true }
                    }
                }
            });
        });
    }
    async findAll(filters) {
        const where = {};
        if (filters?.status) {
            where.status = filters.status;
        }
        if (filters?.storeId) {
            where.storeId = filters.storeId;
        }
        return this.prisma.order.findMany({
            where,
            include: {
                items: {
                    include: { product: true }
                },
                store: { select: { name: true, location: true } },
                user: { select: { email: true, firstName: true, lastName: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async getAnalytics() {
        try {
            const totalOrders = await this.prisma.order.count();
            const totalRevenue = await this.prisma.order.aggregate({
                _sum: { totalAmount: true }
            });
            const ordersByStatus = await this.prisma.order.groupBy({
                by: ['status'],
                _count: true
            });
            const topProducts = await this.prisma.orderItem.groupBy({
                by: ['productId'],
                _sum: { quantity: true },
                _count: true,
                orderBy: { _sum: { quantity: 'desc' } },
                take: 10
            });
            const topProductsWithDetails = await Promise.all(topProducts.map(async (item) => {
                const product = await this.prisma.product.findUnique({
                    where: { id: item.productId },
                    select: { name: true, price: true }
                });
                return {
                    productName: product?.name || 'Unknown',
                    totalSold: item._sum.quantity || 0,
                    orderCount: item._count
                };
            }));
            const thirtyDaysAgo = new Date();
            thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
            const salesTrends = await this.prisma.order.groupBy({
                by: ['createdAt'],
                _sum: { totalAmount: true },
                _count: true,
                where: {
                    createdAt: { gte: thirtyDaysAgo },
                    status: { in: [client_1.OrderStatus.DELIVERED, client_1.OrderStatus.SHIPPED] }
                },
                orderBy: { createdAt: 'asc' }
            });
            const dailySales = salesTrends.reduce((acc, order) => {
                const date = order.createdAt.toISOString().split('T')[0];
                if (!acc[date]) {
                    acc[date] = { revenue: 0, orders: 0 };
                }
                acc[date].revenue += order._sum.totalAmount || 0;
                acc[date].orders += order._count;
                return acc;
            }, {});
            const salesTrendData = Object.entries(dailySales).map(([date, data]) => ({
                date,
                revenue: data.revenue,
                orders: data.orders
            }));
            return {
                totalOrders,
                totalRevenue: totalRevenue._sum.totalAmount || 0,
                ordersByStatus,
                topProducts: topProductsWithDetails,
                salesTrends: salesTrendData
            };
        }
        catch (error) {
            console.error('Analytics error:', error);
            return {
                totalOrders: 0,
                totalRevenue: 0,
                ordersByStatus: [],
                topProducts: [],
                salesTrends: []
            };
        }
    }
    async getDetailedAnalytics() {
        try {
            const categoryPerformance = await this.prisma.orderItem.groupBy({
                by: ['productId'],
                _sum: { quantity: true, unitPrice: true },
                _count: true
            });
            const categoryData = await Promise.all(categoryPerformance.map(async (item) => {
                const product = await this.prisma.product.findUnique({
                    where: { id: item.productId },
                    include: { category: true }
                });
                return {
                    categoryName: product?.category?.name || 'Uncategorized',
                    revenue: (item._sum.quantity || 0) * (item._sum.unitPrice || 0),
                    quantity: item._sum.quantity || 0
                };
            }));
            const categoryStats = categoryData.reduce((acc, item) => {
                if (!acc[item.categoryName]) {
                    acc[item.categoryName] = { revenue: 0, quantity: 0 };
                }
                acc[item.categoryName].revenue += item.revenue;
                acc[item.categoryName].quantity += item.quantity;
                return acc;
            }, {});
            const twelveMonthsAgo = new Date();
            twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
            const monthlyTrends = await this.prisma.order.findMany({
                where: {
                    createdAt: { gte: twelveMonthsAgo },
                    status: { in: [client_1.OrderStatus.DELIVERED, client_1.OrderStatus.SHIPPED] }
                },
                select: { createdAt: true, totalAmount: true }
            });
            const monthlyData = monthlyTrends.reduce((acc, order) => {
                const month = order.createdAt.toISOString().substring(0, 7);
                if (!acc[month]) {
                    acc[month] = { revenue: 0, orders: 0 };
                }
                acc[month].revenue += order.totalAmount;
                acc[month].orders += 1;
                return acc;
            }, {});
            return {
                categoryPerformance: Object.entries(categoryStats).map(([name, data]) => ({
                    category: name,
                    revenue: data.revenue,
                    quantity: data.quantity
                })),
                monthlyTrends: Object.entries(monthlyData).map(([month, data]) => ({
                    month,
                    revenue: data.revenue,
                    orders: data.orders
                })).sort((a, b) => a.month.localeCompare(b.month))
            };
        }
        catch (error) {
            console.error('Detailed analytics error:', error);
            return {
                categoryPerformance: [],
                monthlyTrends: []
            };
        }
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map
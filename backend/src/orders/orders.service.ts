import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { OrderStatus, UserRole } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  // Create order
  async create(userId: string, data: {
    storeId: string;
    items: Array<{ productId: string; quantity: number }>;
    shippingAddress: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
  }) {
    // Validate products and calculate total
    let totalAmount = 0;
    const orderItems: Array<{ productId: string; quantity: number; unitPrice: number }> = [];

    for (const item of data.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
        include: { inventory: true }
      });

      if (!product || !product.isAvailable) {
        throw new BadRequestException(`Product ${item.productId} is not available`);
      }

      if (product.storeId !== data.storeId) {
        throw new BadRequestException(`Product ${item.productId} does not belong to the specified store`);
      }

      if (!product.inventory || product.inventory.stockQuantity < item.quantity) {
        throw new BadRequestException(`Insufficient stock for product ${product.name}`);
      }

      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: product.price
      });

      totalAmount += product.price * item.quantity;
    }

    // Create order and update inventory
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          userId,
          storeId: data.storeId,
          totalAmount,
          shippingAddress: data.shippingAddress,
          status: OrderStatus.PENDING,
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

      // Update inventory - reserve stock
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

  // Get user's orders
  async findUserOrders(userId: string) {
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

  // Get single order
  async findOne(orderId: string, userId: string, userRole: UserRole) {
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
      throw new NotFoundException('Order not found');
    }

    // Check permissions
    if (userRole === UserRole.CUSTOMER && order.userId !== userId) {
      throw new ForbiddenException('Unauthorized');
    }

    if (userRole === UserRole.STORE_OWNER) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { ownedStore: true }
      });
      if (!user?.ownedStore || order.storeId !== user.ownedStore.id) {
        throw new ForbiddenException('Unauthorized');
      }
    }

    return order;
  }

  // Get store orders (Store Owner)
  async findStoreOrders(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ownedStore: true }
    });

    if (!user?.ownedStore) {
      throw new ForbiddenException('Store not found');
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

  // Update order status (Store Owner or Manager)
  async updateStatus(orderId: string, userId: string, userRole: UserRole, newStatus: OrderStatus) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { items: true }
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Verify permissions
    if (userRole === UserRole.STORE_OWNER) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { ownedStore: true }
      });
      if (!user?.ownedStore || order.storeId !== user.ownedStore.id) {
        throw new ForbiddenException('Unauthorized');
      }
    }

    return this.prisma.$transaction(async (tx) => {
      // If order is being canceled, release reserved inventory
      if (newStatus === OrderStatus.CANCELED && order.status !== OrderStatus.CANCELED) {
        for (const item of order.items) {
          await tx.inventory.update({
            where: { productId: item.productId },
            data: {
              reservedQuantity: { decrement: item.quantity }
            }
          });
        }
      }

      // If order is delivered, deduct from actual stock
      if (newStatus === OrderStatus.DELIVERED && order.status !== OrderStatus.DELIVERED) {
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

  // Get all orders (Manager only)
  async findAll(filters?: { status?: OrderStatus; storeId?: string }) {
    const where: any = {};
    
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

  // Get analytics (Manager only)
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

      // Top selling products
      const topProducts = await this.prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true },
        _count: true,
        orderBy: { _sum: { quantity: 'desc' } },
        take: 10
      });

      const topProductsWithDetails = await Promise.all(
        topProducts.map(async (item) => {
          const product = await this.prisma.product.findUnique({
            where: { id: item.productId },
            select: { name: true, price: true }
          });
          return {
            productName: product?.name || 'Unknown',
            totalSold: item._sum.quantity || 0,
            orderCount: item._count
          };
        })
      );

      // Sales trends (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const salesTrends = await this.prisma.order.groupBy({
        by: ['createdAt'],
        _sum: { totalAmount: true },
        _count: true,
        where: {
          createdAt: { gte: thirtyDaysAgo },
          status: { in: [OrderStatus.DELIVERED, OrderStatus.SHIPPED] }
        },
        orderBy: { createdAt: 'asc' }
      });

      // Group by date (daily)
      const dailySales = salesTrends.reduce((acc, order) => {
        const date = order.createdAt.toISOString().split('T')[0];
        if (!acc[date]) {
          acc[date] = { revenue: 0, orders: 0 };
        }
        acc[date].revenue += order._sum.totalAmount || 0;
        acc[date].orders += order._count;
        return acc;
      }, {});

      const salesTrendData = Object.entries(dailySales).map(([date, data]: [string, any]) => ({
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
    } catch (error) {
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

  // Get detailed analytics for charts (Manager only)
  async getDetailedAnalytics() {
    try {
      // Category performance
      const categoryPerformance = await this.prisma.orderItem.groupBy({
        by: ['productId'],
        _sum: { quantity: true, unitPrice: true },
        _count: true
      });

      const categoryData = await Promise.all(
        categoryPerformance.map(async (item) => {
          const product = await this.prisma.product.findUnique({
            where: { id: item.productId },
            include: { category: true }
          });
          return {
            categoryName: product?.category?.name || 'Uncategorized',
            revenue: (item._sum.quantity || 0) * (item._sum.unitPrice || 0),
            quantity: item._sum.quantity || 0
          };
        })
      );

      const categoryStats = categoryData.reduce((acc, item) => {
        if (!acc[item.categoryName]) {
          acc[item.categoryName] = { revenue: 0, quantity: 0 };
        }
        acc[item.categoryName].revenue += item.revenue;
        acc[item.categoryName].quantity += item.quantity;
        return acc;
      }, {});

      // Monthly trends (last 12 months)
      const twelveMonthsAgo = new Date();
      twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

      const monthlyTrends = await this.prisma.order.findMany({
        where: {
          createdAt: { gte: twelveMonthsAgo },
          status: { in: [OrderStatus.DELIVERED, OrderStatus.SHIPPED] }
        },
        select: { createdAt: true, totalAmount: true }
      });

      const monthlyData = monthlyTrends.reduce((acc, order) => {
        const month = order.createdAt.toISOString().substring(0, 7); // YYYY-MM
        if (!acc[month]) {
          acc[month] = { revenue: 0, orders: 0 };
        }
        acc[month].revenue += order.totalAmount;
        acc[month].orders += 1;
        return acc;
      }, {});

      return {
        categoryPerformance: Object.entries(categoryStats).map(([name, data]: [string, any]) => ({
          category: name,
          revenue: data.revenue,
          quantity: data.quantity
        })),
        monthlyTrends: Object.entries(monthlyData).map(([month, data]: [string, any]) => ({
          month,
          revenue: data.revenue,
          orders: data.orders
        })).sort((a, b) => a.month.localeCompare(b.month))
      };
    } catch (error) {
      console.error('Detailed analytics error:', error);
      return {
        categoryPerformance: [],
        monthlyTrends: []
      };
    }
  }
}

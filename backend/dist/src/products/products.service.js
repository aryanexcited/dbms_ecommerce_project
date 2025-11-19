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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
const client_1 = require("@prisma/client");
let ProductsService = class ProductsService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(filters) {
        const where = { isAvailable: true };
        if (filters?.categoryId) {
            where.categoryId = filters.categoryId;
        }
        if (filters?.storeId) {
            where.storeId = filters.storeId;
        }
        if (filters?.search) {
            where.OR = [
                { name: { contains: filters.search, mode: 'insensitive' } },
                { description: { contains: filters.search, mode: 'insensitive' } }
            ];
        }
        return this.prisma.product.findMany({
            where,
            include: {
                category: true,
                store: { select: { name: true, location: true } },
                images: { where: { isThumbnail: true }, take: 1 },
                inventory: { select: { stockQuantity: true, lowStockThreshold: true } }
            },
            orderBy: { createdAt: 'desc' }
        });
    }
    async findOne(id) {
        const product = await this.prisma.product.findUnique({
            where: { id },
            include: {
                category: true,
                store: { select: { name: true, location: true, owner: { select: { firstName: true, lastName: true } } } },
                images: true,
                inventory: true
            }
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return product;
    }
    async create(userId, data) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { ownedStore: true }
        });
        if (!user || user.role !== client_1.UserRole.STORE_OWNER || !user.ownedStore) {
            throw new common_1.ForbiddenException('Only store owners can create products');
        }
        return this.prisma.$transaction(async (tx) => {
            const product = await tx.product.create({
                data: {
                    name: data.name,
                    description: data.description,
                    price: data.price,
                    storeId: user.ownedStore.id,
                    categoryId: data.categoryId,
                    isAvailable: true
                }
            });
            await tx.inventory.create({
                data: {
                    productId: product.id,
                    stockQuantity: data.stockQuantity || 0,
                    reservedQuantity: 0,
                    lowStockThreshold: 10
                }
            });
            return product;
        });
    }
    async update(userId, productId, data) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            include: { store: { include: { owner: true } } }
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        if (product.store.ownerId !== userId) {
            throw new common_1.ForbiddenException('You can only update your own products');
        }
        return this.prisma.product.update({
            where: { id: productId },
            data,
            include: {
                category: true,
                inventory: true
            }
        });
    }
    async delete(userId, productId) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            include: { store: true }
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        if (product.store.ownerId !== userId) {
            throw new common_1.ForbiddenException('You can only delete your own products');
        }
        await this.prisma.product.delete({ where: { id: productId } });
        return { message: 'Product deleted successfully' };
    }
    async getStoreInventory(userId) {
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { ownedStore: true }
        });
        if (!user || !user.ownedStore) {
            throw new common_1.ForbiddenException('Store not found');
        }
        const products = await this.prisma.product.findMany({
            where: { storeId: user.ownedStore.id },
            include: {
                category: true,
                inventory: true,
                images: { where: { isThumbnail: true }, take: 1 }
            },
            orderBy: { createdAt: 'desc' }
        });
        return products;
    }
    async updateInventory(userId, productId, data) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            include: { store: true }
        });
        if (!product || product.store.ownerId !== userId) {
            throw new common_1.ForbiddenException('Unauthorized');
        }
        return this.prisma.inventory.update({
            where: { productId },
            data
        });
    }
    async getCategories() {
        return this.prisma.category.findMany({
            orderBy: { name: 'asc' }
        });
    }
    async createCategory(name) {
        return this.prisma.category.create({
            data: { name }
        });
    }
    async getLowStock(userId, userRole) {
        let where = {};
        if (userRole === client_1.UserRole.STORE_OWNER) {
            const user = await this.prisma.user.findUnique({
                where: { id: userId },
                include: { ownedStore: true }
            });
            if (!user?.ownedStore) {
                throw new common_1.ForbiddenException('Store not found');
            }
            where.storeId = user.ownedStore.id;
        }
        const products = await this.prisma.product.findMany({
            where,
            include: {
                category: true,
                store: { select: { name: true, location: true } },
                inventory: true,
                images: { where: { isThumbnail: true }, take: 1 }
            },
            orderBy: { name: 'asc' }
        });
        return products.filter(product => product.inventory &&
            product.inventory.stockQuantity <= product.inventory.lowStockThreshold);
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map
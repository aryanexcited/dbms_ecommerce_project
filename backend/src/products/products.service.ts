import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import { UserRole } from '@prisma/client';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  // Get all products (public list)
  async findAll(filters?: { categoryId?: number; storeId?: string; search?: string }) {
    const where: any = { isAvailable: true };
    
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

  // Get single product by ID
  async findOne(id: string) {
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
      throw new NotFoundException('Product not found');
    }

    return product;
  }

  // Create product (Store Owner only)
  async create(userId: string, data: {
    name: string;
    description?: string;
    price: number;
    categoryId?: number;
    stockQuantity?: number;
  }) {
    // Get user's store
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ownedStore: true }
    });

    if (!user || user.role !== UserRole.STORE_OWNER || !user.ownedStore) {
      throw new ForbiddenException('Only store owners can create products');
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

      // Create inventory record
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

  // Update product (Store Owner only - their own products)
  async update(userId: string, productId: string, data: {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: number;
    isAvailable?: boolean;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { store: { include: { owner: true } } }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.store.ownerId !== userId) {
      throw new ForbiddenException('You can only update your own products');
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

  // Delete product
  async delete(userId: string, productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { store: true }
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    if (product.store.ownerId !== userId) {
      throw new ForbiddenException('You can only delete your own products');
    }

    await this.prisma.product.delete({ where: { id: productId } });
    return { message: 'Product deleted successfully' };
  }

  // Get store inventory (Store Owner)
  async getStoreInventory(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { ownedStore: true }
    });

    if (!user || !user.ownedStore) {
      throw new ForbiddenException('Store not found');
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

  // Update inventory
  async updateInventory(userId: string, productId: string, data: {
    stockQuantity?: number;
    lowStockThreshold?: number;
  }) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      include: { store: true }
    });

    if (!product || product.store.ownerId !== userId) {
      throw new ForbiddenException('Unauthorized');
    }

    return this.prisma.inventory.update({
      where: { productId },
      data
    });
  }

  // Get all categories
  async getCategories() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' }
    });
  }

  // Create category (Manager only)
  async createCategory(name: string) {
    return this.prisma.category.create({
      data: { name }
    });
  }

  // Get low stock products
  async getLowStock(userId: string, userRole: UserRole) {
    let where: any = {};

    if (userRole === UserRole.STORE_OWNER) {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { ownedStore: true }
      });
      
      if (!user?.ownedStore) {
        throw new ForbiddenException('Store not found');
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

    // Filter products where stock is below threshold
    return products.filter(product => 
      product.inventory && 
      product.inventory.stockQuantity <= product.inventory.lowStockThreshold
    );
  }
}

import { PrismaService } from '../prisma.service';
import { UserRole } from '@prisma/client';
export declare class ProductsService {
    private prisma;
    constructor(prisma: PrismaService);
    findAll(filters?: {
        categoryId?: number;
        storeId?: string;
        search?: string;
    }): Promise<({
        category: {
            id: number;
            name: string;
        };
        store: {
            name: string;
            location: string;
        };
        images: {
            id: string;
            productId: string;
            s3Key: string;
            url: string;
            isThumbnail: boolean;
        }[];
        inventory: {
            stockQuantity: number;
            lowStockThreshold: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        price: number;
        isAvailable: boolean;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        categoryId: number | null;
    })[]>;
    findOne(id: string): Promise<{
        category: {
            id: number;
            name: string;
        };
        store: {
            name: string;
            location: string;
            owner: {
                firstName: string;
                lastName: string;
            };
        };
        images: {
            id: string;
            productId: string;
            s3Key: string;
            url: string;
            isThumbnail: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            stockQuantity: number;
            reservedQuantity: number;
            lowStockThreshold: number;
            productId: string;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        price: number;
        isAvailable: boolean;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        categoryId: number | null;
    }>;
    create(userId: string, data: {
        name: string;
        description?: string;
        price: number;
        categoryId?: number;
        stockQuantity?: number;
    }): Promise<{
        id: string;
        name: string;
        description: string | null;
        price: number;
        isAvailable: boolean;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        categoryId: number | null;
    }>;
    update(userId: string, productId: string, data: {
        name?: string;
        description?: string;
        price?: number;
        categoryId?: number;
        isAvailable?: boolean;
    }): Promise<{
        category: {
            id: number;
            name: string;
        };
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            stockQuantity: number;
            reservedQuantity: number;
            lowStockThreshold: number;
            productId: string;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        price: number;
        isAvailable: boolean;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        categoryId: number | null;
    }>;
    delete(userId: string, productId: string): Promise<{
        message: string;
    }>;
    getStoreInventory(userId: string): Promise<({
        category: {
            id: number;
            name: string;
        };
        images: {
            id: string;
            productId: string;
            s3Key: string;
            url: string;
            isThumbnail: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            stockQuantity: number;
            reservedQuantity: number;
            lowStockThreshold: number;
            productId: string;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        price: number;
        isAvailable: boolean;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        categoryId: number | null;
    })[]>;
    updateInventory(userId: string, productId: string, data: {
        stockQuantity?: number;
        lowStockThreshold?: number;
    }): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        stockQuantity: number;
        reservedQuantity: number;
        lowStockThreshold: number;
        productId: string;
    }>;
    getCategories(): Promise<{
        id: number;
        name: string;
    }[]>;
    createCategory(name: string): Promise<{
        id: number;
        name: string;
    }>;
    getLowStock(userId: string, userRole: UserRole): Promise<({
        category: {
            id: number;
            name: string;
        };
        store: {
            name: string;
            location: string;
        };
        images: {
            id: string;
            productId: string;
            s3Key: string;
            url: string;
            isThumbnail: boolean;
        }[];
        inventory: {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            stockQuantity: number;
            reservedQuantity: number;
            lowStockThreshold: number;
            productId: string;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        price: number;
        isAvailable: boolean;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        categoryId: number | null;
    })[]>;
}

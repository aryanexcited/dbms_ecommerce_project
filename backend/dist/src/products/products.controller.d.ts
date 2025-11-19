import { ProductsService } from './products.service';
declare class CreateProductDto {
    name: string;
    description?: string;
    price: number;
    categoryId?: number;
    stockQuantity?: number;
}
declare class UpdateProductDto {
    name?: string;
    description?: string;
    price?: number;
    categoryId?: number;
    isAvailable?: boolean;
}
declare class UpdateInventoryDto {
    stockQuantity?: number;
    lowStockThreshold?: number;
}
declare class CreateCategoryDto {
    name: string;
}
export declare class ProductsController {
    private readonly productsService;
    constructor(productsService: ProductsService);
    findAll(categoryId?: string, storeId?: string, search?: string): Promise<({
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
    create(createProductDto: CreateProductDto, req: any): Promise<{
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
    update(id: string, updateProductDto: UpdateProductDto, req: any): Promise<{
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
    delete(id: string, req: any): Promise<{
        message: string;
    }>;
    getStoreInventory(req: any): Promise<({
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
    updateInventory(id: string, updateInventoryDto: UpdateInventoryDto, req: any): Promise<{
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
    createCategory(createCategoryDto: CreateCategoryDto): Promise<{
        id: number;
        name: string;
    }>;
    getLowStock(req: any): Promise<({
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
export {};

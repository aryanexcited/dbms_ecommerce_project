import { OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
declare class ShippingAddressDto {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
}
declare class OrderItemDto {
    productId: string;
    quantity: number;
}
declare class CreateOrderDto {
    storeId: string;
    items: OrderItemDto[];
    shippingAddress: ShippingAddressDto;
}
declare class UpdateOrderStatusDto {
    status: OrderStatus;
}
export declare class OrdersController {
    private readonly ordersService;
    constructor(ordersService: OrdersService);
    create(createOrderDto: CreateOrderDto, req: any): Promise<{
        store: {
            id: string;
            name: string;
            isActive: boolean;
            ownerId: string;
            location: string;
        };
        items: ({
            product: {
                images: {
                    id: string;
                    productId: string;
                    s3Key: string;
                    url: string;
                    isThumbnail: boolean;
                }[];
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
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            orderId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        shippingAddress: import("@prisma/client/runtime/library").JsonValue;
        paymentIntentId: string | null;
        userId: string;
    }>;
    getMyOrders(req: any): Promise<({
        store: {
            name: string;
            location: string;
        };
        items: ({
            product: {
                images: {
                    id: string;
                    productId: string;
                    s3Key: string;
                    url: string;
                    isThumbnail: boolean;
                }[];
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
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            orderId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        shippingAddress: import("@prisma/client/runtime/library").JsonValue;
        paymentIntentId: string | null;
        userId: string;
    })[]>;
    getStoreOrders(req: any): Promise<({
        user: {
            email: string;
            firstName: string;
            lastName: string;
        };
        items: ({
            product: {
                id: string;
                name: string;
                description: string | null;
                price: number;
                isAvailable: boolean;
                createdAt: Date;
                updatedAt: Date;
                storeId: string;
                categoryId: number | null;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            orderId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        shippingAddress: import("@prisma/client/runtime/library").JsonValue;
        paymentIntentId: string | null;
        userId: string;
    })[]>;
    getAllOrders(status?: OrderStatus, storeId?: string): Promise<({
        user: {
            email: string;
            firstName: string;
            lastName: string;
        };
        store: {
            name: string;
            location: string;
        };
        items: ({
            product: {
                id: string;
                name: string;
                description: string | null;
                price: number;
                isAvailable: boolean;
                createdAt: Date;
                updatedAt: Date;
                storeId: string;
                categoryId: number | null;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            orderId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        shippingAddress: import("@prisma/client/runtime/library").JsonValue;
        paymentIntentId: string | null;
        userId: string;
    })[]>;
    getAnalytics(): Promise<{
        totalOrders: number;
        totalRevenue: number;
        ordersByStatus: (import(".prisma/client").Prisma.PickEnumerable<import(".prisma/client").Prisma.OrderGroupByOutputType, "status"[]> & {
            _count: number;
        })[];
        topProducts: {
            productName: string;
            totalSold: number;
            orderCount: number;
        }[];
        salesTrends: {
            date: string;
            revenue: any;
            orders: any;
        }[];
    }>;
    getDetailedAnalytics(): Promise<{
        categoryPerformance: {
            category: string;
            revenue: any;
            quantity: any;
        }[];
        monthlyTrends: {
            month: string;
            revenue: any;
            orders: any;
        }[];
    }>;
    getOrder(id: string, req: any): Promise<{
        user: {
            email: string;
            firstName: string;
            lastName: string;
        };
        store: {
            id: string;
            name: string;
            isActive: boolean;
            ownerId: string;
            location: string;
        };
        items: ({
            product: {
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
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            orderId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        shippingAddress: import("@prisma/client/runtime/library").JsonValue;
        paymentIntentId: string | null;
        userId: string;
    }>;
    updateStatus(id: string, updateDto: UpdateOrderStatusDto, req: any): Promise<{
        items: ({
            product: {
                id: string;
                name: string;
                description: string | null;
                price: number;
                isAvailable: boolean;
                createdAt: Date;
                updatedAt: Date;
                storeId: string;
                categoryId: number | null;
            };
        } & {
            id: string;
            productId: string;
            quantity: number;
            unitPrice: number;
            orderId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        storeId: string;
        status: import(".prisma/client").$Enums.OrderStatus;
        totalAmount: number;
        shippingAddress: import("@prisma/client/runtime/library").JsonValue;
        paymentIntentId: string | null;
        userId: string;
    }>;
}
export {};

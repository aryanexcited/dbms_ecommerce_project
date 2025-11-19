import { PrismaService } from '../prisma.service';
import { OrderStatus, UserRole } from '@prisma/client';
export declare class OrdersService {
    private prisma;
    constructor(prisma: PrismaService);
    create(userId: string, data: {
        storeId: string;
        items: Array<{
            productId: string;
            quantity: number;
        }>;
        shippingAddress: {
            street: string;
            city: string;
            state: string;
            zipCode: string;
            country: string;
        };
    }): Promise<{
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
    findUserOrders(userId: string): Promise<({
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
    findOne(orderId: string, userId: string, userRole: UserRole): Promise<{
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
    findStoreOrders(userId: string): Promise<({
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
    updateStatus(orderId: string, userId: string, userRole: UserRole, newStatus: OrderStatus): Promise<{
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
    findAll(filters?: {
        status?: OrderStatus;
        storeId?: string;
    }): Promise<({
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
}

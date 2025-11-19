import { PrismaService } from '../prisma.service';
export declare class CartService {
    private prisma;
    constructor(prisma: PrismaService);
    getCart(userId: string): Promise<{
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
            cartId: string;
        })[];
    } & {
        id: string;
        createdAt: Date;
        updatedAt: Date;
        userId: string;
    }>;
    addToCart(userId: string, productId: string, quantity?: number): Promise<{
        id: string;
        productId: string;
        quantity: number;
        cartId: string;
    }>;
    updateCartItem(userId: string, productId: string, quantity: number): Promise<{
        id: string;
        productId: string;
        quantity: number;
        cartId: string;
    }>;
    removeFromCart(userId: string, productId: string): Promise<{
        id: string;
        productId: string;
        quantity: number;
        cartId: string;
    }>;
    clearCart(userId: string): Promise<import(".prisma/client").Prisma.BatchPayload>;
}

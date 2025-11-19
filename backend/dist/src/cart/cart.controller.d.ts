import { CartService } from './cart.service';
export declare class CartController {
    private readonly cartService;
    constructor(cartService: CartService);
    getCart(req: any): Promise<{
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
    addToCart(body: {
        productId: string;
        quantity?: number;
    }, req: any): Promise<{
        id: string;
        productId: string;
        quantity: number;
        cartId: string;
    }>;
    updateCartItem(body: {
        productId: string;
        quantity: number;
    }, req: any): Promise<{
        id: string;
        productId: string;
        quantity: number;
        cartId: string;
    }>;
    removeFromCart(productId: string, req: any): Promise<{
        id: string;
        productId: string;
        quantity: number;
        cartId: string;
    }>;
    clearCart(req: any): Promise<import(".prisma/client").Prisma.BatchPayload>;
}

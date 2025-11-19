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
exports.CartService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma.service");
let CartService = class CartService {
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getCart(userId) {
        let cart = await this.prisma.cart.findUnique({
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
                }
            }
        });
        if (!cart) {
            cart = await this.prisma.cart.create({
                data: { userId },
                include: {
                    items: {
                        include: {
                            product: {
                                include: {
                                    images: { where: { isThumbnail: true }, take: 1 }
                                }
                            }
                        }
                    }
                }
            });
        }
        return cart;
    }
    async addToCart(userId, productId, quantity = 1) {
        console.log(`Adding to cart - userId: ${userId}, productId: ${productId}, quantity: ${quantity}`);
        const cart = await this.getCart(userId);
        console.log(`Cart found/created: ${cart.id}`);
        const existingItem = await this.prisma.cartItem.findUnique({
            where: { cartId_productId: { cartId: cart.id, productId } }
        });
        if (existingItem) {
            console.log(`Updating existing cart item: ${existingItem.id}`);
            return this.prisma.cartItem.update({
                where: { id: existingItem.id },
                data: { quantity: existingItem.quantity + quantity }
            });
        }
        console.log(`Creating new cart item`);
        return this.prisma.cartItem.create({
            data: { cartId: cart.id, productId, quantity }
        });
    }
    async updateCartItem(userId, productId, quantity) {
        const cart = await this.getCart(userId);
        if (quantity <= 0) {
            return this.prisma.cartItem.delete({
                where: { cartId_productId: { cartId: cart.id, productId } }
            });
        }
        return this.prisma.cartItem.update({
            where: { cartId_productId: { cartId: cart.id, productId } },
            data: { quantity }
        });
    }
    async removeFromCart(userId, productId) {
        const cart = await this.getCart(userId);
        return this.prisma.cartItem.delete({
            where: { cartId_productId: { cartId: cart.id, productId } }
        });
    }
    async clearCart(userId) {
        const cart = await this.getCart(userId);
        return this.prisma.cartItem.deleteMany({
            where: { cartId: cart.id }
        });
    }
};
exports.CartService = CartService;
exports.CartService = CartService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], CartService);
//# sourceMappingURL=cart.service.js.map
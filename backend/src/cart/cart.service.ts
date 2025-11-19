import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async getCart(userId: string) {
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

  async addToCart(userId: string, productId: string, quantity: number = 1) {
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

  async updateCartItem(userId: string, productId: string, quantity: number) {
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

  async removeFromCart(userId: string, productId: string) {
    const cart = await this.getCart(userId);
    
    return this.prisma.cartItem.delete({
      where: { cartId_productId: { cartId: cart.id, productId } }
    });
  }

  async clearCart(userId: string) {
    const cart = await this.getCart(userId);
    
    return this.prisma.cartItem.deleteMany({
      where: { cartId: cart.id }
    });
  }
}
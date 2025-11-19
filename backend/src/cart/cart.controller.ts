import { Controller, Get, Post, Put, Delete, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '@prisma/client';
import { CartService } from './cart.service';

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  async getCart(@Request() req) {
    return this.cartService.getCart(req.user.id);
  }

  @Post('add')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  async addToCart(@Body() body: { productId: string; quantity?: number }, @Request() req) {
    console.log('Cart add endpoint called:', { userId: req.user.id, body });
    try {
      const result = await this.cartService.addToCart(req.user.id, body.productId, body.quantity || 1);
      console.log('Cart add successful:', result);
      return result;
    } catch (error) {
      console.error('Cart add error:', error);
      throw error;
    }
  }

  @Put('update')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  async updateCartItem(@Body() body: { productId: string; quantity: number }, @Request() req) {
    return this.cartService.updateCartItem(req.user.id, body.productId, body.quantity);
  }

  @Delete('remove/:productId')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  async removeFromCart(@Param('productId') productId: string, @Request() req) {
    return this.cartService.removeFromCart(req.user.id, productId);
  }

  @Delete('clear')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  async clearCart(@Request() req) {
    return this.cartService.clearCart(req.user.id);
  }
}
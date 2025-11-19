import { Controller, Get, Post, Put, Body, Param, Query, UseGuards, Request, HttpStatus, HttpCode } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole, OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
import { IsNotEmpty, IsString, IsArray, IsNumber, ValidateNested, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

class ShippingAddressDto {
  @IsString() @IsNotEmpty() street: string;
  @IsString() @IsNotEmpty() city: string;
  @IsString() @IsNotEmpty() state: string;
  @IsString() @IsNotEmpty() zipCode: string;
  @IsString() @IsNotEmpty() country: string;
}

class OrderItemDto {
  @IsString() @IsNotEmpty() productId: string;
  @IsNumber() quantity: number;
}

class CreateOrderDto {
  @IsString() @IsNotEmpty() storeId: string;
  @IsArray() @ValidateNested({ each: true }) @Type(() => OrderItemDto) items: OrderItemDto[];
  @ValidateNested() @Type(() => ShippingAddressDto) shippingAddress: ShippingAddressDto;
}

class UpdateOrderStatusDto {
  @IsEnum(OrderStatus) status: OrderStatus;
}

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  // Create order (Customer)
  @Post()
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createOrderDto: CreateOrderDto, @Request() req) {
    return this.ordersService.create(req.user.id, createOrderDto);
  }

  // Get user's orders (Customer)
  @Get('my-orders')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getMyOrders(@Request() req) {
    return this.ordersService.findUserOrders(req.user.id);
  }

  // Get store orders (Store Owner)
  @Get('store-orders')
  @Roles(UserRole.STORE_OWNER)
  @HttpCode(HttpStatus.OK)
  async getStoreOrders(@Request() req) {
    return this.ordersService.findStoreOrders(req.user.id);
  }

  // Get all orders (Manager)
  @Get('all')
  @Roles(UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getAllOrders(@Query('status') status?: OrderStatus, @Query('storeId') storeId?: string) {
    return this.ordersService.findAll({ status, storeId });
  }

  // Get analytics (Manager)
  @Get('analytics')
  @Roles(UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getAnalytics() {
    return this.ordersService.getAnalytics();
  }

  // Get detailed analytics for charts (Manager)
  @Get('analytics/detailed')
  @Roles(UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getDetailedAnalytics() {
    return this.ordersService.getDetailedAnalytics();
  }

  // Get single order
  @Get(':id')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getOrder(@Param('id') id: string, @Request() req) {
    return this.ordersService.findOne(id, req.user.id, req.user.role);
  }

  // Update order status
  @Put(':id/status')
  @Roles(UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async updateStatus(@Param('id') id: string, @Body() updateDto: UpdateOrderStatusDto, @Request() req) {
    return this.ordersService.updateStatus(id, req.user.id, req.user.role, updateDto.status);
  }
}

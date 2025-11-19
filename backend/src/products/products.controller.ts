import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Request, HttpStatus, HttpCode } from '@nestjs/common';
import { RolesGuard, Roles } from '../auth/roles.guard';
import { UserRole } from '@prisma/client';
import { AuthGuard } from '@nestjs/passport';
import { ProductsService } from './products.service';
import { IsNotEmpty, IsNumber, IsString, IsOptional, IsBoolean } from 'class-validator';

class CreateProductDto {
  @IsString() @IsNotEmpty() name: string;
  @IsString() @IsOptional() description?: string;
  @IsNumber() price: number;
  @IsNumber() @IsOptional() categoryId?: number;
  @IsNumber() @IsOptional() stockQuantity?: number;
}

class UpdateProductDto {
  @IsString() @IsOptional() name?: string;
  @IsString() @IsOptional() description?: string;
  @IsNumber() @IsOptional() price?: number;
  @IsNumber() @IsOptional() categoryId?: number;
  @IsBoolean() @IsOptional() isAvailable?: boolean;
}

class UpdateInventoryDto {
  @IsNumber() @IsOptional() stockQuantity?: number;
  @IsNumber() @IsOptional() lowStockThreshold?: number;
}

class CreateCategoryDto {
  @IsString() @IsNotEmpty() name: string;
}

@UseGuards(AuthGuard('jwt'), RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // Get all products - accessible by all authenticated users
  @Get()
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async findAll(
    @Query('categoryId') categoryId?: string,
    @Query('storeId') storeId?: string,
    @Query('search') search?: string
  ) {
    const filters: any = {};
    if (categoryId) filters.categoryId = parseInt(categoryId);
    if (storeId) filters.storeId = storeId;
    if (search) filters.search = search;
    
    return this.productsService.findAll(filters);
  }

  // Get single product
  @Get(':id')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // Create product - Store Owner only
  @Post()
  @Roles(UserRole.STORE_OWNER)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createProductDto: CreateProductDto, @Request() req) {
    return this.productsService.create(req.user.id, createProductDto);
  }

  // Update product - Store Owner only
  @Put(':id')
  @Roles(UserRole.STORE_OWNER)
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto, @Request() req) {
    return this.productsService.update(req.user.id, id, updateProductDto);
  }

  // Delete product - Store Owner only
  @Delete(':id')
  @Roles(UserRole.STORE_OWNER)
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string, @Request() req) {
    return this.productsService.delete(req.user.id, id);
  }

  // Get store inventory - Store Owner only
  @Get('store/inventory')
  @Roles(UserRole.STORE_OWNER)
  @HttpCode(HttpStatus.OK)
  async getStoreInventory(@Request() req) {
    return this.productsService.getStoreInventory(req.user.id);
  }

  // Update inventory - Store Owner only
  @Put(':id/inventory')
  @Roles(UserRole.STORE_OWNER)
  @HttpCode(HttpStatus.OK)
  async updateInventory(@Param('id') id: string, @Body() updateInventoryDto: UpdateInventoryDto, @Request() req) {
    return this.productsService.updateInventory(req.user.id, id, updateInventoryDto);
  }

  // Get all categories
  @Get('categories/list')
  @Roles(UserRole.CUSTOMER, UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getCategories() {
    return this.productsService.getCategories();
  }

  // Create category - Manager only
  @Post('categories')
  @Roles(UserRole.MANAGER)
  @HttpCode(HttpStatus.CREATED)
  async createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    return this.productsService.createCategory(createCategoryDto.name);
  }

  // Get low stock products
  @Get('alerts/low-stock')
  @Roles(UserRole.STORE_OWNER, UserRole.MANAGER)
  @HttpCode(HttpStatus.OK)
  async getLowStock(@Request() req) {
    return this.productsService.getLowStock(req.user.id, req.user.role);
  }
}

import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Request,
} from '@nestjs/common';
import { CartItemsService } from './cart-items.service';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Cart Items')
@Controller('cart-items')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CartItemsController {
  constructor(private readonly cartItemsService: CartItemsService) { }

  @Post()
  @ApiOperation({ summary: 'Add an item to cart' })
  @ApiResponse({ status: 201, description: 'Item added successfully.' })
  async create(@Request() req, @Body() createCartItemDto: CreateCartItemDto) {
    return await this.cartItemsService.create(createCartItemDto, req.user.userId);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all cart items (Admin only)' })
  @ApiResponse({ status: 200, description: 'Cart items retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async findAll() {
    return await this.cartItemsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a cart item by ID' })
  @ApiResponse({ status: 200, description: 'Cart item retrieved successfully.' })
  async findOne(@Param('id') id: string) {
    return await this.cartItemsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update cart item quantity' })
  @ApiResponse({ status: 200, description: 'Cart item updated successfully.' })
  async update(
    @Param('id') id: string,
    @Body() updateCartItemDto: UpdateCartItemDto,
  ) {
    return await this.cartItemsService.update(id, updateCartItemDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a cart item' })
  @ApiResponse({ status: 200, description: 'Cart item removed successfully.' })
  async remove(@Param('id') id: string) {
    return await this.cartItemsService.remove(id);
  }

  @Delete('cart/:cartId/product/:productId')
  @ApiOperation({ summary: 'Remove a specific product from a specific cart' })
  @ApiResponse({ status: 200, description: 'Product removed from cart successfully.' })
  async removeFromCart(
    @Param('cartId') cartId: string,
    @Param('productId') productId: string,
  ) {
    return await this.cartItemsService.removeFromCart(cartId, productId);
  }
}

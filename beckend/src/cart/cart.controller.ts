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
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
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

@ApiTags('Cart')
@Controller('cart')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CartController {
  constructor(private readonly cartService: CartService) { }

  @Post()
  @ApiOperation({ summary: 'Create or get a cart for user' })
  @ApiResponse({ status: 201, description: 'Cart created/retrieved successfully.' })
  async create(@Body() createCartDto: CreateCartDto) {
    return await this.cartService.create(createCartDto);
  }

  @Get()
  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all carts (Admin only)' })
  @ApiResponse({ status: 200, description: 'Carts retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async findAll() {
    return await this.cartService.findAll();
  }

  @Get('mine')
  @ApiOperation({ summary: 'Get current user cart' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully.' })
  async findMine(@Request() req) {
    return await this.cartService.findByUserId(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a cart by ID' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully.' })
  async findOne(@Param('id') id: string) {
    return await this.cartService.findOne(id);
  }

  @Get('user/:userId')
  @ApiOperation({ summary: 'Get cart by user ID' })
  @ApiResponse({ status: 200, description: 'Cart retrieved successfully.' })
  async findByUserId(@Param('userId') userId: string) {
    return await this.cartService.findByUserId(userId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a cart' })
  @ApiResponse({ status: 200, description: 'Cart updated successfully.' })
  async update(@Param('id') id: string, @Body() updateCartDto: UpdateCartDto) {
    return await this.cartService.update(id, updateCartDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a cart' })
  @ApiResponse({ status: 200, description: 'Cart deleted successfully.' })
  async remove(@Param('id') id: string) {
    return await this.cartService.remove(id);
  }
}

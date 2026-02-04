import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
} from '@nestjs/common';
import { OrderItemsService } from './order-items.service';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';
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

@ApiTags('Order Items')
@Controller('order-items')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class OrderItemsController {
  constructor(private readonly orderItemsService: OrderItemsService) { }

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Create a new order item (Admin/System only)' })
  @ApiResponse({ status: 201, description: 'Order item created successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async create(@Body() createOrderItemDto: CreateOrderItemDto) {
    return await this.orderItemsService.create(createOrderItemDto);
  }

  @Get()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get all order items (Admin only)' })
  @ApiResponse({ status: 200, description: 'Order items retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async findAll() {
    return await this.orderItemsService.findAll();
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Get an order item by ID (Admin only)' })
  @ApiResponse({ status: 200, description: 'Order item retrieved successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async findOne(@Param('id') id: string) {
    return await this.orderItemsService.findOne(id);
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Update an order item (Admin only)' })
  @ApiResponse({ status: 200, description: 'Order item updated successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async update(
    @Param('id') id: string,
    @Body() updateOrderItemDto: UpdateOrderItemDto,
  ) {
    return await this.orderItemsService.update(id, updateOrderItemDto);
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Delete an order item (Admin only)' })
  @ApiResponse({ status: 200, description: 'Order item deleted successfully.' })
  @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
  async remove(@Param('id') id: string) {
    return await this.orderItemsService.remove(id);
  }
}

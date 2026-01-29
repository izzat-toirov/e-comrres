import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderItemDto } from './dto/create-order-item.dto';
import { UpdateOrderItemDto } from './dto/update-order-item.dto';

@Injectable()
export class OrderItemsService {
  constructor(private prisma: PrismaService) {}

  async create(createOrderItemDto: CreateOrderItemDto) {
    try {
      // Check if order and product exist
      const [order, product] = await Promise.all([
        this.prisma.order.findUnique({
          where: { id: createOrderItemDto.orderId },
        }),
        this.prisma.product.findUnique({
          where: { id: createOrderItemDto.productId },
        }),
      ]);

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
          data: null,
        };
      }

      if (!product) {
        return {
          success: false,
          message: 'Product not found',
          data: null,
        };
      }

      if (product.stock < createOrderItemDto.quantity) {
        return {
          success: false,
          message: `Not enough stock. Available: ${product.stock}, Requested: ${createOrderItemDto.quantity}`,
          data: null,
        };
      }

      const orderItem = await this.prisma.orderItem.create({
        data: createOrderItemDto,
        include: {
          order: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });

      // Update product stock
      await this.prisma.product.update({
        where: { id: createOrderItemDto.productId },
        data: {
          stock: {
            decrement: createOrderItemDto.quantity,
          },
        },
      });

      return {
        success: true,
        message: 'Order item created successfully',
        data: orderItem,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error creating order item',
        data: null,
      };
    }
  }

  async findAll() {
    try {
      const orderItems = await this.prisma.orderItem.findMany({
        include: {
          order: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });
      return {
        success: true,
        message: 'Order items retrieved successfully',
        data: orderItems,
        count: orderItems.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving order items',
        data: [],
        count: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const orderItem = await this.prisma.orderItem.findUnique({
        where: { id },
        include: {
          order: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });

      if (!orderItem) {
        return {
          success: false,
          message: 'Order item not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Order item retrieved successfully',
        data: orderItem,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving order item',
        data: null,
      };
    }
  }

  async update(id: string, updateOrderItemDto: UpdateOrderItemDto) {
    try {
      const orderItem = await this.prisma.orderItem.update({
        where: { id },
        data: updateOrderItemDto,
        include: {
          order: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });

      return {
        success: true,
        message: 'Order item updated successfully',
        data: orderItem,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Order item not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error updating order item',
        data: null,
      };
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.orderItem.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Order item removed successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Order item not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error removing order item',
        data: null,
      };
    }
  }
}

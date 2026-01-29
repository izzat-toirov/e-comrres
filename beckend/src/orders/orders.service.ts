import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/order.dto';
import { UpdateOrderDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) { }

  async create(createOrderDto: CreateOrderDto) {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: createOrderDto.userId },
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found',
          data: null,
        };
      }

      // Create order with transaction to handle order items
      const order = await this.prisma.$transaction(async (tx) => {
        // Create the order first
        const newOrder = await tx.order.create({
          data: {
            userId: createOrderDto.userId,
            totalAmount: createOrderDto.totalAmount,
            status: createOrderDto.status
              ? (createOrderDto.status.toUpperCase() as any)
              : undefined,
          },
        });

        // Create order items if provided
        if (createOrderDto.orderItems && createOrderDto.orderItems.length > 0) {
          for (const item of createOrderDto.orderItems) {
            await tx.orderItem.create({
              data: {
                orderId: newOrder.id,
                productId: item.productId,
                quantity: item.quantity,
                price: item.price,
              },
            });
          }
        }

        // Return the complete order with relations
        return tx.order.findUnique({
          where: { id: newOrder.id },
          include: {
            user: true,
            orderItems: {
              include: {
                product: {
                  include: {
                    images: true,
                  },
                },
              },
            },
          },
        });
      });

      return {
        success: true,
        message: 'Order created successfully',
        data: order,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error creating order',
        data: null,
      };
    }
  }

  async findAll() {
    try {
      const orders = await this.prisma.order.findMany({
        include: {
          user: true,
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });
      return {
        success: true,
        message: 'Orders retrieved successfully',
        data: orders,
        count: orders.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving orders',
        data: [],
        count: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const order = await this.prisma.order.findUnique({
        where: { id },
        include: {
          user: true,
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });

      if (!order) {
        return {
          success: false,
          message: 'Order not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Order retrieved successfully',
        data: order,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving order',
        data: null,
      };
    }
  }

  async findByUserId(userId: string) {
    try {
      const orders = await this.prisma.order.findMany({
        where: { userId },
        include: {
          user: true,
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });

      return {
        success: true,
        message: 'Orders retrieved successfully',
        data: orders,
        count: orders.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving orders',
        data: [],
        count: 0,
      };
    }
  }

  async update(id: string, updateOrderDto: UpdateOrderDto) {
    try {
      const data: any = { ...updateOrderDto };
      if (
        updateOrderDto.status &&
        ['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(
          updateOrderDto.status.toUpperCase(),
        )
      ) {
        data.status = updateOrderDto.status.toUpperCase() as any;
      } else if (updateOrderDto.status !== undefined) {
        // If status is provided but invalid, remove it from update data
        delete data.status;
      }

      const order = await this.prisma.order.update({
        where: { id },
        data,
        include: {
          user: true,
          orderItems: {
            include: {
              product: true,
            },
          },
        },
      });

      return {
        success: true,
        message: 'Order updated successfully',
        data: order,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Order not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error updating order',
        data: null,
      };
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.order.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Order deleted successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Order not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error deleting order',
        data: null,
      };
    }
  }
}

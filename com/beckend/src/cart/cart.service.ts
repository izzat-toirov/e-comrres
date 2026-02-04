import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) { }

  async create(createCartDto: CreateCartDto) {
    try {
      // Check if user exists
      const user = await this.prisma.user.findUnique({
        where: { id: createCartDto.userId },
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found',
          data: null,
        };
      }

      // Check if cart already exists for this user
      const existingCart = await this.prisma.cart.findUnique({
        where: { userId: createCartDto.userId },
      });

      if (existingCart) {
        return {
          success: false,
          message: 'Cart already exists for this user',
          data: existingCart,
        };
      }

      const cart = await this.prisma.cart.create({
        data: createCartDto,
        include: {
          user: true,
          items: {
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

      return {
        success: true,
        message: 'Cart created successfully',
        data: cart,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error creating cart',
        data: null,
      };
    }
  }

  async findAll() {
    try {
      const carts = await this.prisma.cart.findMany({
        include: {
          user: true,
          items: {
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
      return {
        success: true,
        message: 'Carts retrieved successfully',
        data: carts,
        count: carts.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving carts',
        data: [],
        count: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const cart = await this.prisma.cart.findUnique({
        where: { id },
        include: {
          user: true,
          items: {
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

      if (!cart) {
        return {
          success: false,
          message: 'Cart not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Cart retrieved successfully',
        data: cart,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving cart',
        data: null,
      };
    }
  }

  async findByUserId(userId: string) {
    try {
      const cart = await this.prisma.cart.findUnique({
        where: { userId },
        include: {
          user: true,
          items: {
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

      if (!cart) {
        return {
          success: false,
          message: 'Cart not found for this user',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Cart retrieved successfully',
        data: cart,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving cart',
        data: null,
      };
    }
  }

  async update(id: string, updateCartDto: UpdateCartDto) {
    try {
      const cart = await this.prisma.cart.update({
        where: { id },
        data: updateCartDto,
        include: {
          user: true,
          items: {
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

      return {
        success: true,
        message: 'Cart updated successfully',
        data: cart,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Cart not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error updating cart',
        data: null,
      };
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.cart.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Cart deleted successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Cart not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error deleting cart',
        data: null,
      };
    }
  }
}

import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCartItemDto } from './dto/create-cart-item.dto';
import { UpdateCartItemDto } from './dto/update-cart-item.dto';

@Injectable()
export class CartItemsService {
  constructor(private prisma: PrismaService) { }

  async create(createCartItemDto: CreateCartItemDto, userId: string) {
    try {
      // Find or create cart for the user if cartId is not provided
      let cartId = createCartItemDto.cartId;

      if (!cartId) {
        let cart = await this.prisma.cart.findUnique({
          where: { userId },
        });

        if (!cart) {
          cart = await this.prisma.cart.create({
            data: { userId },
          });
        }
        cartId = cart.id;
      }

      // Check if product exists
      const product = await this.prisma.product.findUnique({
        where: { id: createCartItemDto.productId },
      });

      if (!product) {
        throw new NotFoundException('Product not found');
      }

      if (product.stock < createCartItemDto.quantity) {
        throw new BadRequestException(`Not enough stock. Available: ${product.stock}, Requested: ${createCartItemDto.quantity}`);
      }

      // Check if cart item already exists
      let cartItem = await this.prisma.cartItem.findUnique({
        where: {
          cartId_productId: {
            cartId: cartId,
            productId: createCartItemDto.productId,
          },
        },
      });

      if (cartItem) {
        // Just return the existing item instead of incrementing quantity
        // This ensures the product is added only "once" in terms of instance
        return {
          success: true,
          message: 'Product already in cart',
          data: cartItem,
        };
      } else {
        // Create new cart item
        cartItem = await this.prisma.cartItem.create({
          data: {
            cartId: cartId,
            productId: createCartItemDto.productId,
            quantity: createCartItemDto.quantity,
          },
          include: {
            cart: {
              include: {
                user: true,
              },
            },
            product: true,
          },
        });
      }

      return {
        success: true,
        message: 'Cart item added successfully',
        data: cartItem,
      };
    } catch (error) {
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }
      throw new BadRequestException(error.message || 'Error adding cart item');
    }
  }

  async findAll() {
    try {
      const cartItems = await this.prisma.cartItem.findMany({
        include: {
          cart: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });
      return {
        success: true,
        message: 'Cart items retrieved successfully',
        data: cartItems,
        count: cartItems.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving cart items',
        data: [],
        count: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const cartItem = await this.prisma.cartItem.findUnique({
        where: { id },
        include: {
          cart: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });

      if (!cartItem) {
        return {
          success: false,
          message: 'Cart item not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Cart item retrieved successfully',
        data: cartItem,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving cart item',
        data: null,
      };
    }
  }

  async update(id: string, updateCartItemDto: UpdateCartItemDto) {
    try {
      // Find current item to get productId
      const currentItem = await this.prisma.cartItem.findUnique({
        where: { id },
        include: { product: true }
      });

      if (!currentItem) {
        throw new NotFoundException('Cart item not found');
      }

      // If quantity is being updated, check stock
      if (updateCartItemDto.quantity !== undefined) {
        if (currentItem.product.stock < updateCartItemDto.quantity) {
          throw new BadRequestException(`Not enough stock. Available: ${currentItem.product.stock}`);
        }
      }

      const cartItem = await this.prisma.cartItem.update({
        where: { id },
        data: updateCartItemDto,
        include: {
          cart: {
            include: {
              user: true,
            },
          },
          product: true,
        },
      });

      return {
        success: true,
        message: 'Cart item updated successfully',
        data: cartItem,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Cart item not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error updating cart item',
        data: null,
      };
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.cartItem.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Cart item removed successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Cart item not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error removing cart item',
        data: null,
      };
    }
  }

  async removeFromCart(cartId: string, productId: string) {
    try {
      await this.prisma.cartItem.delete({
        where: {
          cartId_productId: {
            cartId,
            productId,
          },
        },
      });

      return {
        success: true,
        message: 'Product removed from cart successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Cart item not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error removing product from cart',
        data: null,
      };
    }
  }
}

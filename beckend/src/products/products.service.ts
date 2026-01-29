import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/product.dto';
import { UpdateProductDto } from './dto/product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) { }

  async create(createProductDto: CreateProductDto) {
    try {
      const product = await this.prisma.product.create({
        data: createProductDto,
        include: {
          category: true,
          images: {
            orderBy: { order: 'asc' },
          },
        },
      });
      return {
        success: true,
        message: 'Product created successfully',
        data: product,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error creating product',
        data: null,
      };
    }
  }

  async findAll(
    pagination?: { skip?: number; take?: number },
    where?: any,
    orderBy?: any,
  ) {
    try {
      const products = await this.prisma.product.findMany({
        skip: pagination?.skip,
        take: pagination?.take,
        where,
        orderBy,
        include: {
          category: true,
          images: {
            orderBy: { order: 'asc' },
          },
        },
      });

      const total = await this.prisma.product.count({ where });

      return {
        success: true,
        message: 'Products retrieved successfully',
        data: products,
        total,
        count: products.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving products',
        data: [],
        count: 0,
        total: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const product = await this.prisma.product.findUnique({
        where: { id },
        include: {
          category: true,
          images: {
            orderBy: { order: 'asc' },
          },
        },
      });

      if (!product) {
        return {
          success: false,
          message: 'Product not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Product retrieved successfully',
        data: product,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving product',
        data: null,
      };
    }
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    try {
      const product = await this.prisma.product.update({
        where: { id },
        data: updateProductDto,
        include: {
          category: true,
          images: {
            orderBy: { order: 'asc' },
          },
        },
      });

      return {
        success: true,
        message: 'Product updated successfully',
        data: product,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Product not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error updating product',
        data: null,
      };
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.product.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Product deleted successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Product not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error deleting product',
        data: null,
      };
    }
  }
}

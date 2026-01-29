import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    try {
      const category = await this.prisma.category.create({
        data: createCategoryDto,
      });
      return {
        success: true,
        message: 'Category created successfully',
        data: category,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error creating category',
        data: null,
      };
    }
  }

  async findAll() {
    try {
      const categories = await this.prisma.category.findMany({
        include: {
          products: true,
        },
      });
      return {
        success: true,
        message: 'Categories retrieved successfully',
        data: categories,
        count: categories.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving categories',
        data: [],
        count: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const category = await this.prisma.category.findUnique({
        where: { id },
        include: {
          products: true,
        },
      });

      if (!category) {
        return {
          success: false,
          message: 'Category not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'Category retrieved successfully',
        data: category,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving category',
        data: null,
      };
    }
  }

  async update(id: string, updateCategoryDto: UpdateCategoryDto) {
    try {
      const category = await this.prisma.category.update({
        where: { id },
        data: updateCategoryDto,
      });

      return {
        success: true,
        message: 'Category updated successfully',
        data: category,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Category not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error updating category',
        data: null,
      };
    }
  }

  async remove(id: string) {
    try {
      await this.prisma.category.delete({
        where: { id },
      });

      return {
        success: true,
        message: 'Category deleted successfully',
        data: null,
      };
    } catch (error) {
      if (error.code === 'P2025') {
        return {
          success: false,
          message: 'Category not found',
          data: null,
        };
      }

      return {
        success: false,
        message: error.message || 'Error deleting category',
        data: null,
      };
    }
  }
}

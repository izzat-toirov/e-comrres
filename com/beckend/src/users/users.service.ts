import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) { }

  async create(createUserDto: CreateUserDto) {
    try {
      // Don't allow creating users with SUPER_ADMIN role from regular user creation
      if (
        createUserDto.role &&
        createUserDto.role.toUpperCase() === 'SUPER_ADMIN'
      ) {
        return {
          success: false,
          message: 'Cannot create user with SUPER_ADMIN role',
          data: null,
        };
      }

      // Generate secure activation token using UUID
      const activationToken = uuidv4();

      // Use Prisma transaction to ensure atomicity
      const user = await this.prisma.$transaction(async (prisma) => {
        // Check if email already exists
        const existingUser = await prisma.user.findUnique({
          where: { email: createUserDto.email },
        });

        if (existingUser) {
          throw new BadRequestException('User with this email already exists');
        }

        // Hash the password if provided
        let hashedPassword = createUserDto.password;
        if (createUserDto.password) {
          hashedPassword = await bcrypt.hash(createUserDto.password, 10);
        }

        // Create user with isActive: true/false and secure token
        const newUser = await prisma.user.create({
          data: {
            ...createUserDto,
            password: hashedPassword,
            role: (createUserDto.role as any) || 'USER',
            isActive: createUserDto.isActive !== undefined ? createUserDto.isActive : false,
            activationToken,
          },
        });

        return newUser;
      });

      return {
        success: true,
        message:
          'User created successfully. Please check your email to activate your account.',
        data: user,
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      return {
        success: false,
        message: error.message || 'Error creating user',
        data: null,
      };
    }
  }

  async findAll() {
    try {
      const users = await this.prisma.user.findMany({
        include: {
          orders: true,
          cart: true,
        },
      });
      return {
        success: true,
        message: 'Users retrieved successfully',
        data: users,
        count: users.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving users',
        data: [],
        count: 0,
      };
    }
  }

  async findOne(id: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id },
        include: {
          orders: true,
          cart: true,
        },
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'User retrieved successfully',
        data: user,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving user',
        data: null,
      };
    }
  }

  async findByEmail(email: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return {
          success: false,
          message: 'User not found',
          data: null,
        };
      }

      return {
        success: true,
        message: 'User retrieved successfully',
        data: user,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message || 'Error retrieving user',
        data: null,
      };
    }
  }

  async update(id: string, updateUserDto: UpdateUserDto, requester: any) {
    try {
      const targetUser = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!targetUser) {
        throw new NotFoundException('User not found');
      }

      const data: any = { ...updateUserDto };

      // O'zgartirib bo'lmaydigan maydonlarni tozalash
      delete data.id;
      delete data.createdAt;
      delete data.updatedAt;
      delete data.cart;
      delete data.orders;

      // Role va status o'zgartirish qoidalari
      if (updateUserDto.role || updateUserDto.isActive !== undefined) {
        const isSelfUpdate = requester.userId === id;
        const isAdmin = requester.role === 'ADMIN' || requester.role === 'SUPER_ADMIN';

        if (!isAdmin && !isSelfUpdate) {
          throw new ForbiddenException("Sizda role yoki statusni o'zgartirish huquqi yo'q");
        }

        // Faqat ADMIN/SUPER_ADMIN boshqalarning role-ini o'zgartira oladi
        if ((updateUserDto.role || updateUserDto.isActive !== undefined) && !isAdmin) {
          delete data.role;
          delete data.isActive;
        }

        // ADMIN faqat USERlarni o'zgartira oladi
        if (requester.role === 'ADMIN' && targetUser.role !== 'USER' && !isSelfUpdate) {
          throw new BadRequestException("ADMIN faqat oddiy foydalanuvchilarni tahrirlay oladi");
        }

        // SUPER_ADMIN role yaratishni taqiqlash (xavfsizlik uchun)
        if (updateUserDto.role === 'SUPER_ADMIN' && requester.role !== 'SUPER_ADMIN') {
          delete data.role;
        }
      }

      if (data.password) {
        data.password = await bcrypt.hash(data.password, 10);
      }

      const user = await this.prisma.user.update({
        where: { id },
        data,
      });

      return {
        success: true,
        message: 'User updated successfully',
        data: user,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new BadRequestException(error.message || 'Error updating user');
    }
  }

  async remove(id: string, requester: any) {
    try {
      const targetUser = await this.prisma.user.findUnique({
        where: { id },
      });

      if (!targetUser) {
        throw new NotFoundException('User not found');
      }

      // SUPER_ADMIN cannot be deleted by anyone
      if (targetUser.role === 'SUPER_ADMIN') {
        throw new BadRequestException("SUPER_ADMINni o'chirib bo'lmaydi");
      }

      // ADMIN can only delete USERs
      if (requester.role === 'ADMIN') {
        if (targetUser.role !== 'USER') {
          throw new BadRequestException("ADMIN faqat oddiy foydalanuvchilarni o'chira oladi");
        }
      }

      // SUPER_ADMIN cannot delete themselves
      if (
        requester.role === 'SUPER_ADMIN' &&
        targetUser.id === requester.userId
      ) {
        throw new BadRequestException("SUPER_ADMIN o'zini o'zi o'chira olmaydi");
      }

      await this.prisma.user.delete({ where: { id } });
      return {
        success: true,
        message: 'User deleted successfully',
        data: null,
      };
    } catch (error) {
      if (
        error instanceof NotFoundException ||
        error instanceof BadRequestException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new BadRequestException(error.message || 'Error deleting user');
    }
  }
}

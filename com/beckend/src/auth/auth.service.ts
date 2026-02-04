import {
  Injectable,
  OnApplicationBootstrap,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { MailService } from '../mail/mail.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private mailService: MailService,
  ) { }

  async onApplicationBootstrap() {
    await this.initializeSuperAdmin();
  }

  async initializeSuperAdmin() {
    try {
      // Check if any super_admin already exists
      const existingSuperAdmin = await this.prisma.user.findFirst({
        where: {
          role: 'SUPER_ADMIN',
        },
      });

      if (existingSuperAdmin) {
        console.log('Super admin already exists');
        return;
      }

      // Create super admin user
      const hashedPassword = await bcrypt.hash('admin123', 10); // Default password
      const superAdmin = await this.prisma.user.create({
        data: {
          email: 'superadmin@example.com',
          password: hashedPassword,
          name: 'Super Admin',
          role: 'SUPER_ADMIN',
          isActive: true,
        },
      });

      console.log('Super admin created successfully:', superAdmin.email);
    } catch (error) {
      console.error('Error initializing super admin:', error);
    }
  }

  async register(registerDto: RegisterDto) {
    const { name, email, password, phoneNumber } = registerDto;

    // Generate secure activation token using UUID
    const activationToken = uuidv4();

    try {
      // Use Prisma transaction to ensure atomicity
      const user = await this.prisma.$transaction(async (prisma) => {
        // Check if user already exists
        const existingUser = await prisma.user.findUnique({
          where: { email },
        });

        if (existingUser) {
          throw new BadRequestException('User with this email already exists');
        }

        // Hash the password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user with isActive: false
        const newUser = await prisma.user.create({
          data: {
            name,
            email,
            password: hashedPassword,
            phoneNumber,
            isActive: false,
            activationToken,
          },
        });

        // Send activation email
        try {
          await this.mailService.sendActivationMail(
            email,
            name,
            activationToken,
          );
          console.log(`Activation email sent to ${email}`);
        } catch (emailError) {
          // If email fails, we log it and verify the user automatically for development convenience
          // In a strict production env, you might want to fail or fallback to SMS
          console.warn('Failed to send activation email, activating user automatically:', emailError.message);

          await prisma.user.update({
            where: { id: newUser.id },
            data: { isActive: true }
          });
        }

        return newUser;
      });

      return {
        success: true,
        message:
          'User registered successfully. Please check your email to activate your account.',
        data: { id: user.id, email: user.email, name: user.name },
      };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }

      // Handle transaction rollback case
      if (error.message === 'Failed to send activation email') {
        throw new BadRequestException('Registration failed. Please try again.');
      }

      return {
        success: false,
        message: error.message || 'Error creating user',
        data: null,
      };
    }
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Find user by email
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Please activate your account first');
    }

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Generate JWT token
    const payload = { sub: user.id, email: user.email, role: user.role };
    const token = this.jwtService.sign(payload);

    return {
      success: true,
      message: 'Login successful',
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          isActive: user.isActive,
        },
      },
    };
  }

  async activateAccount(token: string) {
    // Find user by activation token
    const user = await this.prisma.user.findFirst({
      where: { activationToken: token },
    });

    if (!user) {
      throw new BadRequestException('Invalid activation token');
    }

    // Prevent re-activation of already active accounts
    if (user.isActive) {
      throw new BadRequestException('Account is already activated');
    }

    // Update user to active and clear the activation token
    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: {
        isActive: true,
        activationToken: null, // Clear the token after use
      },
    });

    return {
      success: true,
      message: 'Account activated successfully',
      data: {
        id: updatedUser.id,
        email: updatedUser.email,
        name: updatedUser.name,
      },
    };
  }

  async getProfile(userId: string) {
    if (!userId) {
      throw new UnauthorizedException('User ID not found in request');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        orders: {
          include: {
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
        },
        cart: {
          include: {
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
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    // Parolni xavfsizlik uchun o'chirib yuboramiz
    const { password, ...userWithoutPassword } = user;

    return {
      success: true,
      message: 'Profile retrieved successfully',
      data: userWithoutPassword,
    };
  }

  async updateProfile(userId: string, updateUserDto: any) {
    // Role o'zgarishini taqiqlash (faqat SUPER_ADMIN users service orqali qila oladi)
    if (updateUserDto.role) {
      delete updateUserDto.role;
    }

    // IsActive holatini o'zgartirishni taqiqlash
    if (updateUserDto.isActive !== undefined) {
      delete updateUserDto.isActive;
    }

    // Parolni hash qilish agar u yuborilgan bo'lsa
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
    });

    return {
      success: true,
      message: 'Profile updated successfully',
      data: updatedUser,
    };
  }
}

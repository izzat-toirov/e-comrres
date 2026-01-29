import {
    Controller,
    Post,
    UseInterceptors,
    UploadedFile,
    UploadedFiles,
    BadRequestException,
    Body,
    UseGuards,
} from '@nestjs/common';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import {
    ApiTags,
    ApiOperation,
    ApiConsumes,
    ApiBody,
    ApiResponse,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { multerConfig } from '../config/multer.config';
import { PrismaService } from '../prisma/prisma.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';
import { SupabaseService } from './supabase.service';

@ApiTags('Upload')
@Controller('upload')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class UploadController {
    constructor(
        private prisma: PrismaService,
        private supabaseService: SupabaseService
    ) { }

    @Post('product-image')
    @Roles(Role.ADMIN, Role.SUPER_ADMIN)
    @UseInterceptors(FileInterceptor('image', multerConfig))
    @ApiOperation({
        summary: 'Upload single product image to Supabase',
        description: 'Upload a single image for a product to Supabase Storage. Optionally link it to an existing product.'
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                image: {
                    type: 'string',
                    format: 'binary',
                    description: 'Image file (jpg, jpeg, png, gif, webp) - Max 5MB',
                },
                productId: {
                    type: 'string',
                    description: 'Optional: Product ID to link the image to',
                },
                isPrimary: {
                    type: 'string',
                    enum: ['true', 'false'],
                    description: 'Optional: Set as primary image (default: false)',
                },
            },
            required: ['image'],
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Image uploaded successfully to Supabase',
        schema: {
            example: {
                success: true,
                message: 'Image uploaded successfully',
                data: {
                    id: 'uuid-here',
                    imageUrl: 'https://xxx.supabase.co/storage/v1/object/public/kiyim/products/file.jpg',
                    isPrimary: false,
                },
            },
        },
    })
    @ApiResponse({ status: 400, description: 'Bad request - No file uploaded or invalid file type' })
    async uploadProductImage(
        @UploadedFile() file: Express.Multer.File,
        @Body('productId') productId?: string,
        @Body('isPrimary') isPrimary?: string,
    ) {
        if (!file) {
            throw new BadRequestException('No file uploaded');
        }

        // Upload to Supabase
        const imageUrl = await this.supabaseService.uploadFile(file, 'products');

        // If productId is provided, save to ProductImage table
        if (productId) {
            const productImage = await this.prisma.productImage.create({
                data: {
                    productId,
                    imageUrl,
                    isPrimary: isPrimary === 'true',
                    order: 0,
                },
            });

            return {
                success: true,
                message: 'Image uploaded successfully to Supabase',
                data: {
                    id: productImage.id,
                    imageUrl: productImage.imageUrl,
                    isPrimary: productImage.isPrimary,
                },
            };
        }

        // Return just the URL if no productId
        return {
            success: true,
            message: 'Image uploaded successfully to Supabase',
            data: {
                imageUrl,
            },
        };
    }

    @Post('product-images')
    @Roles(Role.ADMIN, Role.SUPER_ADMIN)
    @UseInterceptors(FilesInterceptor('images', 10, multerConfig))
    @ApiOperation({
        summary: 'Upload multiple product images to Supabase',
        description: 'Upload up to 10 images for a product to Supabase Storage.'
    })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                images: {
                    type: 'array',
                    items: {
                        type: 'string',
                        format: 'binary',
                    },
                    description: 'Image files (jpg, jpeg, png, gif, webp) - Max 10 files, 5MB each',
                },
                productId: {
                    type: 'string',
                    description: 'Product ID to link the images to',
                },
            },
            required: ['images', 'productId'],
        },
    })
    @ApiResponse({
        status: 201,
        description: 'Images uploaded successfully to Supabase',
    })
    async uploadProductImages(
        @UploadedFiles() files: Express.Multer.File[],
        @Body('productId') productId: string,
    ) {
        if (!files || files.length === 0) {
            throw new BadRequestException('No files uploaded');
        }

        if (!productId) {
            throw new BadRequestException('Product ID is required');
        }

        const uploadedImages = await Promise.all(
            files.map(async (file, index) => {
                const imageUrl = await this.supabaseService.uploadFile(file, 'products');
                return this.prisma.productImage.create({
                    data: {
                        productId,
                        imageUrl,
                        isPrimary: index === 0,
                        order: index,
                    },
                });
            }),
        );

        return {
            success: true,
            message: `${uploadedImages.length} images uploaded successfully to Supabase`,
            data: uploadedImages.map((img) => ({
                id: img.id,
                imageUrl: img.imageUrl,
                isPrimary: img.isPrimary,
                order: img.order,
            })),
        };
    }
}

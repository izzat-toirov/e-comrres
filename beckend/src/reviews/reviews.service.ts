import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, createReviewDto: CreateReviewDto) {
        return this.prisma.review.create({
            data: {
                ...createReviewDto,
                userId,
            },
        });
    }

    findAll() {
        return this.prisma.review.findMany({
            include: {
                user: { select: { name: true, id: true } },
                product: { select: { title: true, id: true } },
            },
        });
    }

    findByProduct(productId: string) {
        return this.prisma.review.findMany({
            where: { productId },
            include: {
                user: { select: { name: true, id: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
    }

    findOne(id: string) {
        return this.prisma.review.findUnique({
            where: { id },
            include: {
                user: { select: { name: true, id: true } },
                product: true,
            },
        });
    }

    async update(id: string, userId: string, role: string, updateReviewDto: UpdateReviewDto) {
        const review = await this.prisma.review.findUnique({ where: { id } });

        if (!review) {
            throw new NotFoundException('Review not found');
        }

        if (review.userId !== userId && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('You can only update your own review');
        }

        return this.prisma.review.update({
            where: { id },
            data: updateReviewDto,
        });
    }

    async remove(id: string, userId: string, role: string) {
        const review = await this.prisma.review.findUnique({ where: { id } });

        if (!review) {
            throw new NotFoundException('Review not found');
        }

        if (review.userId !== userId && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('You can only delete your own review');
        }

        return this.prisma.review.delete({
            where: { id },
        });
    }
}

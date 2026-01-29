import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Injectable()
export class AddressesService {
    constructor(private prisma: PrismaService) { }

    async create(userId: string, createAddressDto: CreateAddressDto) {
        // If this is the first address, make it default
        const count = await this.prisma.address.count({
            where: { userId: userId },
        });

        if (count === 0) {
            createAddressDto.isDefault = true;
        }

        if (createAddressDto.isDefault) {
            // Unset other defaults
            await this.prisma.address.updateMany({
                where: { userId: userId, isDefault: true },
                data: { isDefault: false },
            });
        }

        return this.prisma.address.create({
            data: {
                ...createAddressDto,
                userId,
            },
        });
    }

    findAll() {
        return this.prisma.address.findMany();
    }

    findByUser(userId: string) {
        return this.prisma.address.findMany({
            where: { userId },
            orderBy: { isDefault: 'desc' },
        });
    }

    async findOne(id: string, userId: string, role: string) {
        const address = await this.prisma.address.findUnique({
            where: { id },
        });

        if (!address) {
            throw new NotFoundException('Address not found');
        }

        if (address.userId !== userId && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('You can only view your own address');
        }

        return address;
    }

    async update(id: string, userId: string, role: string, updateAddressDto: UpdateAddressDto) {
        const address = await this.prisma.address.findUnique({ where: { id } });

        if (!address) {
            throw new NotFoundException('Address not found');
        }

        if (address.userId !== userId && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('You can only update your own address');
        }

        if (updateAddressDto.isDefault) {
            // Unset other defaults for THIS user
            await this.prisma.address.updateMany({
                where: { userId: address.userId, isDefault: true },
                data: { isDefault: false },
            });
        }

        return this.prisma.address.update({
            where: { id },
            data: updateAddressDto,
        });
    }

    async remove(id: string, userId: string, role: string) {
        const address = await this.prisma.address.findUnique({ where: { id } });

        if (!address) {
            throw new NotFoundException('Address not found');
        }

        if (address.userId !== userId && role !== 'ADMIN' && role !== 'SUPER_ADMIN') {
            throw new ForbiddenException('You can only delete your own address');
        }

        return this.prisma.address.delete({
            where: { id },
        });
    }
}

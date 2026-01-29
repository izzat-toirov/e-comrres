import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation } from '@nestjs/swagger';
import { AddressesService } from './addresses.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Addresses')
@ApiBearerAuth()
@Controller('addresses')
@UseGuards(JwtAuthGuard)
export class AddressesController {
    constructor(private readonly addressesService: AddressesService) { }

    @Post()
    @ApiOperation({ summary: 'Create an address', description: 'Authenticated users only.' })
    create(@Request() req, @Body() createAddressDto: CreateAddressDto) {
        return this.addressesService.create(req.user.userId, createAddressDto);
    }

    @Get()
    @Roles(Role.ADMIN, Role.SUPER_ADMIN)
    @UseGuards(RolesGuard)
    @ApiOperation({ summary: 'Get all addresses', description: 'Required roles: ADMIN, SUPER_ADMIN' })
    findAll() {
        return this.addressesService.findAll();
    }

    @Get('user/:userId')
    @ApiOperation({ summary: 'Get addresses by user', description: 'User can see their own. Admin/SuperAdmin can see any.' })
    findByUser(@Request() req, @Param('userId') userId: string) {
        // Users can only see their own addresses, Admins can see any
        if (req.user.userId !== userId && req.user.role !== Role.ADMIN && req.user.role !== Role.SUPER_ADMIN) {
            throw new ForbiddenException('You can only view your own addresses');
        }
        return this.addressesService.findByUser(userId);
    }

    @Get(':id')
    findOne(@Request() req, @Param('id') id: string) {
        // Service should check ownership
        return this.addressesService.findOne(id, req.user.userId, req.user.role);
    }

    @Patch(':id')
    update(@Request() req, @Param('id') id: string, @Body() updateAddressDto: UpdateAddressDto) {
        return this.addressesService.update(id, req.user.userId, req.user.role, updateAddressDto);
    }

    @Delete(':id')
    remove(@Request() req, @Param('id') id: string) {
        return this.addressesService.remove(id, req.user.userId, req.user.role);
    }
}

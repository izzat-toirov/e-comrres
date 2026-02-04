import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateAddressDto {
    @ApiProperty({ description: 'Street address' })
    @IsString()
    @IsNotEmpty()
    street: string;

    @ApiProperty({ description: 'City' })
    @IsString()
    @IsNotEmpty()
    city: string;

    @ApiProperty({ description: 'State or Province', required: false })
    @IsString()
    @IsOptional()
    state?: string;

    @ApiProperty({ description: 'Zip or Postal Code' })
    @IsString()
    @IsNotEmpty()
    zipCode: string;

    @ApiProperty({ description: 'Country' })
    @IsString()
    @IsNotEmpty()
    country: string;

    @ApiProperty({ description: 'Set as default address', required: false, default: false })
    @IsBoolean()
    @IsOptional()
    isDefault?: boolean;
}

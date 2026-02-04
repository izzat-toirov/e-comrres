import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class GenerateDescriptionDto {
    @ApiProperty({
        description: 'Product title',
        example: 'Nike Air Max 2024',
    })
    @IsString()
    @IsNotEmpty()
    title: string;

    @ApiProperty({
        description: 'Product category',
        example: 'Shoes',
        required: false,
    })
    @IsString()
    @IsOptional()
    category?: string;

    @ApiProperty({
        description: 'Product features',
        example: 'Comfortable, Breathable, Lightweight',
        required: false,
    })
    @IsString()
    @IsOptional()
    features?: string;
}

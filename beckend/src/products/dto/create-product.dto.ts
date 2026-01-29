import {
  IsString,
  IsNumber,
  IsPositive,
  IsInt,
  Min,
  MaxLength,
  IsUUID,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProductDto {
  @ApiProperty({ example: 'iPhone 13', description: 'Product title' })
  @IsString()
  @MaxLength(200)
  title: string;

  @ApiProperty({
    example: 'Latest iPhone model',
    description: 'Product description',
    required: false,
  })
  @IsString()
  description?: string;

  @ApiProperty({ example: 999.99, description: 'Product price' })
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({ example: 'Medium', description: 'Product size', required: false })
  @IsString()
  @IsOptional()
  size?: string;

  @ApiProperty({ example: 'Black', description: 'Product color', required: false })
  @IsString()
  @IsOptional()
  color?: string;

  @ApiProperty({ example: 10, description: 'Product stock quantity' })
  @IsInt()
  @Min(0)
  stock: number;

  @ApiProperty({ example: 'clxyz123abc', description: 'Category ID' })
  @IsUUID()
  categoryId: string;
}

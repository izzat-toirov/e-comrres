import {
  IsString,
  IsNumber,
  IsPositive,
  IsOptional,
  IsEnum,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

enum SizeEnum {
  XS = 'XS',
  S = 'S',
  M = 'M',
  L = 'L',
  XL = 'XL',
  XXL = 'XXL',
}

enum ColorEnum {
  RED = 'red',
  BLUE = 'blue',
  GREEN = 'green',
  BLACK = 'black',
  WHITE = 'white',
  GRAY = 'gray',
}

export class CreateProductDto {
  @ApiProperty({
    example: 'Premium T-Shirt',
    description: 'Product title',
  })
  @IsString()
  title: string;

  @ApiProperty({
    example: 'High quality cotton t-shirt',
    description: 'Product description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 29.99,
    description: 'Product price',
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  price: number;

  @ApiProperty({
    example: 'M',
    description: 'Product size',
    enum: SizeEnum,
  })
  @IsString()
  size: string;

  @ApiProperty({
    example: 'blue',
    description: 'Product color',
    enum: ColorEnum,
  })
  @IsString()
  color: string;

  @ApiProperty({
    example: 100,
    description: 'Product stock quantity',
    minimum: 0,
  })
  @IsNumber()
  @Min(0)
  stock: number;

  @ApiProperty({
    example: 'clxi12345',
    description: 'Category ID',
  })
  @IsString()
  categoryId: string;
}

export class UpdateProductDto {
  @ApiProperty({
    example: 'Premium T-Shirt',
    description: 'Product title',
    required: false,
  })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({
    example: 'High quality cotton t-shirt',
    description: 'Product description',
    required: false,
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    example: 29.99,
    description: 'Product price',
    minimum: 0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;

  @ApiProperty({
    example: 'M',
    description: 'Product size',
    enum: SizeEnum,
    required: false,
  })
  @IsOptional()
  @IsString()
  size?: string;

  @ApiProperty({
    example: 'blue',
    description: 'Product color',
    enum: ColorEnum,
    required: false,
  })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiProperty({
    example: 100,
    description: 'Product stock quantity',
    minimum: 0,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  stock?: number;

  @ApiProperty({
    example: 'clxi12345',
    description: 'Category ID',
    required: false,
  })
  @IsOptional()
  @IsString()
  categoryId?: string;
}

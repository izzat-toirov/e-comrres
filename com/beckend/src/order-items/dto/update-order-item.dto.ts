import {
  IsUUID,
  IsInt,
  Min,
  IsNumber,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateOrderItemDto {
  @ApiProperty({
    example: 'clxyz123abc',
    description: 'Order ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  orderId?: string;

  @ApiProperty({
    example: 'clabc123xyz',
    description: 'Product ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiProperty({
    example: 2,
    description: 'Quantity of product',
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;

  @ApiProperty({
    example: 499.99,
    description: 'Price of product',
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  price?: number;
}

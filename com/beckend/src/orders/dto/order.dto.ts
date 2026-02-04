import {
  IsString,
  IsNumber,
  IsPositive,
  IsArray,
  ValidateNested,
  IsEnum,
  IsUUID,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';

enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

class OrderItemDto {
  @ApiProperty({
    example: 'clxi12345',
    description: 'Product ID',
  })
  @IsString()
  productId: string;

  @ApiProperty({
    example: 2,
    description: 'Quantity of the product',
    minimum: 1,
  })
  @IsNumber()
  @IsPositive()
  quantity: number;

  @ApiProperty({
    example: 29.99,
    description: 'Price per unit',
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  price: number;
}

export class CreateOrderDto {
  @ApiProperty({
    example: 'clxyz123abc',
    description: 'User ID',
  })
  @IsUUID()
  userId: string;

  @ApiProperty({
    type: [OrderItemDto],
    description: 'List of items in the order',
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OrderItemDto)
  orderItems: OrderItemDto[];

  @ApiProperty({
    example: 59.98,
    description: 'Total amount for the order',
    minimum: 0,
  })
  @IsNumber()
  @IsPositive()
  totalAmount: number;

  @ApiProperty({
    example: 'PENDING',
    description: 'Order status',
    enum: OrderStatus,
    required: false,
  })
  @IsOptional()
  @IsEnum(OrderStatus)
  status?: string;
}

export class UpdateOrderDto {
  @ApiProperty({
    example: 'PROCESSING',
    description: 'New order status',
    enum: OrderStatus,
  })
  @IsEnum(OrderStatus)
  status: OrderStatus;
}

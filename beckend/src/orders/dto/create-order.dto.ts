import {
  IsUUID,
  IsNumber,
  IsPositive,
  IsEnum,
  IsOptional,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

enum OrderStatus {
  PENDING = 'PENDING',
  PROCESSING = 'PROCESSING',
  SHIPPED = 'SHIPPED',
  DELIVERED = 'DELIVERED',
  CANCELLED = 'CANCELLED',
}

export class CreateOrderDto {
  @ApiProperty({ example: 'clxyz123abc', description: 'User ID' })
  @IsUUID()
  userId: string;

  @ApiProperty({ example: 999.99, description: 'Total amount' })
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

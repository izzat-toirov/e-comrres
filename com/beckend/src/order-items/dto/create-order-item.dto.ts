import { IsUUID, IsInt, Min, IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateOrderItemDto {
  @ApiProperty({ example: 'clxyz123abc', description: 'Order ID' })
  @IsUUID()
  orderId: string;

  @ApiProperty({ example: 'clabc123xyz', description: 'Product ID' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 2, description: 'Quantity of product' })
  @IsInt()
  @Min(1)
  quantity: number;

  @ApiProperty({ example: 499.99, description: 'Price of product' })
  @IsNumber()
  @IsPositive()
  price: number;
}

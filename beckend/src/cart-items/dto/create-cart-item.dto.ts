import { IsUUID, IsInt, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCartItemDto {
  @ApiProperty({ example: 'clxyz123abc', description: 'Cart ID', required: false })
  @IsUUID()
  @IsOptional()
  cartId?: string;

  @ApiProperty({ example: 'clabc123xyz', description: 'Product ID' })
  @IsUUID()
  productId: string;

  @ApiProperty({ example: 2, description: 'Quantity of product' })
  @IsInt()
  @Min(1)
  quantity: number;
}

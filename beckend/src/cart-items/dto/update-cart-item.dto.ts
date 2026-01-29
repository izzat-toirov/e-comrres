import { IsUUID, IsInt, Min, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartItemDto {
  @ApiProperty({ example: 'clxyz123abc', description: 'Cart ID', required: false })
  @IsOptional()
  @IsUUID()
  cartId?: string;

  @ApiProperty({ example: 'clabc123xyz', description: 'Product ID', required: false })
  @IsOptional()
  @IsUUID()
  productId?: string;

  @ApiProperty({ example: 2, description: 'Quantity of product', required: false })
  @IsOptional()
  @IsInt()
  @Min(1)
  quantity?: number;
}
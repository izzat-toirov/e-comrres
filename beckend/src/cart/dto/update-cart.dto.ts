import { IsUUID, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartDto {
  @ApiProperty({
    example: 'clxyz123abc',
    description: 'User ID',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  userId?: string;
}

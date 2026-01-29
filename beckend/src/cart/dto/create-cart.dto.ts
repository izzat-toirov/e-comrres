import { IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCartDto {
  @ApiProperty({ example: 'clxyz123abc', description: 'User ID' })
  @IsUUID()
  userId: string;
}

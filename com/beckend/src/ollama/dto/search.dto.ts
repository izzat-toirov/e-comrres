import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SearchDto {
    @ApiProperty({
        description: 'Natural language search query',
        example: 'qizil rangli, 500 ming somdan arzon koyilak',
    })
    @IsString()
    @IsNotEmpty()
    query: string;
}

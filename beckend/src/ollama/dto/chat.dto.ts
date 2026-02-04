import { IsString, IsNotEmpty, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ChatDto {
    @ApiProperty({
        description: 'User message to the chatbot',
        example: 'Qanday mahsulotlar bor?',
    })
    @IsString()
    @IsNotEmpty()
    message: string;

    @ApiProperty({
        description: 'Optional conversation context',
        required: false,
        example: { userId: '123', previousMessages: [] },
    })
    @IsOptional()
    context?: any;
}

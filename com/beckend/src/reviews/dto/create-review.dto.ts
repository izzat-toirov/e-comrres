import { IsInt, IsNotEmpty, IsOptional, IsString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateReviewDto {
    @ApiProperty({ description: 'ID of the product being reviewed' })
    @IsString()
    @IsNotEmpty()
    productId: string;

    @ApiProperty({ description: 'Rating from 1 to 5', minimum: 1, maximum: 5 })
    @IsInt()
    @Min(1)
    @Max(5)
    rating: number;

    @ApiProperty({ description: 'Optional comment', required: false })
    @IsString()
    @IsOptional()
    comment?: string;
}

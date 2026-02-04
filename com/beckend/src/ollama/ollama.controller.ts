import {
    Controller,
    Post,
    Body,
    Get,
    Param,
    UseGuards,
    Request,
} from '@nestjs/common';
import {
    ApiTags,
    ApiOperation,
    ApiResponse,
    ApiBearerAuth,
} from '@nestjs/swagger';
import { OllamaService } from './ollama.service';
import { ChatDto } from './dto/chat.dto';
import { SearchDto } from './dto/search.dto';
import { GenerateDescriptionDto } from './dto/generate-description.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('Ollama AI')
@Controller('ollama')
export class OllamaController {
    constructor(private readonly ollamaService: OllamaService) { }

    @Post('chat')
    @ApiOperation({ summary: 'Chat with AI assistant (Public)' })
    @ApiResponse({ status: 200, description: 'Chat response generated' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    chat(@Body() chatDto: ChatDto) {
        return this.ollamaService.chat(chatDto);
    }

    @Post('search')
    @ApiOperation({ summary: 'Smart product search with natural language (Public)' })
    @ApiResponse({ status: 200, description: 'Search results returned' })
    @ApiResponse({ status: 400, description: 'Bad request' })
    search(@Body() searchDto: SearchDto) {
        return this.ollamaService.smartSearch(searchDto);
    }

    @Get('recommend/:productId')
    @ApiOperation({ summary: 'Get AI-powered product recommendations (Public)' })
    @ApiResponse({ status: 200, description: 'Recommendations generated' })
    @ApiResponse({ status: 404, description: 'Product not found' })
    async getRecommendations(
        @Param('productId') productId: string,
        @Request() req,
    ) {
        // Try to get userId from JWT if authenticated
        const userId = req.user?.userId;
        return this.ollamaService.getProductRecommendations(productId, userId);
    }

    @Post('generate-description')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN, Role.SUPER_ADMIN)
    @ApiBearerAuth()
    @ApiOperation({ summary: 'Generate product description with AI (Admin only)' })
    @ApiResponse({ status: 200, description: 'Description generated' })
    @ApiResponse({ status: 401, description: 'Unauthorized' })
    @ApiResponse({ status: 403, description: 'Forbidden (Admin only)' })
    generateDescription(@Body() dto: GenerateDescriptionDto) {
        return this.ollamaService.generateProductDescription(dto);
    }

    @Get('health')
    @ApiOperation({ summary: 'Check Ollama service health (Public)' })
    @ApiResponse({ status: 200, description: 'Health check result' })
    healthCheck() {
        return this.ollamaService.healthCheck();
    }
}

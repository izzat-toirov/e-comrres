import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Ollama } from 'ollama';
import { PrismaService } from '../prisma/prisma.service';
import { ChatDto } from './dto/chat.dto';
import { SearchDto } from './dto/search.dto';
import { GenerateDescriptionDto } from './dto/generate-description.dto';

@Injectable()
export class OllamaService {
    private readonly logger = new Logger(OllamaService.name);
    private ollama: Ollama;
    private readonly model: string;

    constructor(
        private configService: ConfigService,
        private prisma: PrismaService,
    ) {
        const host = this.configService.get<string>('OLLAMA_HOST') || 'http://localhost:11434';
        this.model = this.configService.get<string>('OLLAMA_MODEL') || 'llama2';

        this.ollama = new Ollama({ host });
        this.logger.log(`Ollama service initialized with host: ${host}, model: ${this.model}`);
    }

    /**
     * Chatbot - Customer support assistant
     */
    async chat(chatDto: ChatDto) {
        try {
            const systemPrompt = `You are a helpful e-commerce customer support assistant. 
You help customers with:
- Product inquiries
- Order status
- General shopping questions
- Product recommendations

Be friendly, concise, and helpful. Answer in the same language as the user's question.`;

            const response = await this.ollama.chat({
                model: this.model,
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: chatDto.message },
                ],
            });

            return {
                success: true,
                message: 'Chat response generated',
                data: {
                    response: response.message.content,
                    model: this.model,
                },
            };
        } catch (error) {
            this.logger.error('Chat error:', error);
            throw new BadRequestException(
                'Failed to generate chat response. Make sure Ollama is running.',
            );
        }
    }

    /**
     * Smart Search - Natural language product search
     */
    async smartSearch(searchDto: SearchDto) {
        try {
            // Get all products
            const products = await this.prisma.product.findMany({
                include: {
                    category: true,
                    images: true,
                },
                take: 50, // Limit for performance
            });

            if (products.length === 0) {
                return {
                    success: true,
                    message: 'No products found',
                    data: [],
                };
            }

            // Create a simplified product list for AI
            const productList = products.map((p) => ({
                id: p.id,
                title: p.title,
                description: p.description,
                price: p.price,
                category: p.category.name,
                color: p.color,
                size: p.size,
            }));

            const prompt = `You are a product search assistant. 
User query: "${searchDto.query}"

Available products:
${JSON.stringify(productList, null, 2)}

Based on the user's query, return ONLY a JSON array of product IDs that match the query.
Consider: price range, color, category, size, and description.
Return format: ["id1", "id2", "id3"]
If no products match, return: []`;

            const response = await this.ollama.generate({
                model: this.model,
                prompt: prompt,
            });

            // Parse AI response
            let matchedIds: string[] = [];
            try {
                // Extract JSON from response
                const jsonMatch = response.response.match(/\[.*\]/s);
                if (jsonMatch) {
                    matchedIds = JSON.parse(jsonMatch[0]);
                }
            } catch (parseError) {
                this.logger.warn('Failed to parse AI response, returning all products');
                matchedIds = products.map((p) => p.id);
            }

            // Filter products based on AI response
            const matchedProducts = products.filter((p) => matchedIds.includes(p.id));

            return {
                success: true,
                message: 'Smart search completed',
                data: matchedProducts,
                count: matchedProducts.length,
            };
        } catch (error) {
            this.logger.error('Smart search error:', error);
            throw new BadRequestException('Failed to perform smart search');
        }
    }

    /**
     * Product Recommendations - AI-powered recommendations
     */
    async getProductRecommendations(productId: string, userId?: string) {
        // 1. Get current product
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            include: {
                category: true,
                images: true,
            },
        });

        if (!product) {
            throw new BadRequestException('Product not found');
        }

        // 2. Get user history (DB only operation)
        let userHistory: any[] = [];
        if (userId) {
            const orders = await this.prisma.order.findMany({
                where: { userId },
                include: {
                    orderItems: { include: { product: true } },
                },
                take: 5,
            });

            userHistory = orders.flatMap((order) =>
                order.orderItems.map((item) => ({
                    title: item.product.title,
                    category: item.product.categoryId,
                    price: item.product.price,
                })),
            );
        }

        // 3. Get similar products (DB only operation)
        // Defined OUTSIDE try/catch so it's available for fallback
        const similarProducts = await this.prisma.product.findMany({
            where: {
                id: { not: productId },
                OR: [
                    { categoryId: product.categoryId },
                    { color: product.color },
                ],
            },
            include: {
                category: true,
                images: true,
            },
            take: 20,
        });

        // 4. Try AI Re-ranking
        try {
            const productList = similarProducts.map((p) => ({
                id: p.id,
                title: p.title,
                price: p.price,
                category: p.category.name,
                color: p.color,
            }));

            const prompt = `You are a product recommendation engine.

Current product: ${product.title} (${product.category.name}, ${product.price} so'm)
User purchase history: ${JSON.stringify(userHistory)}

Available similar products:
${JSON.stringify(productList, null, 2)}

Recommend the top 5 most relevant products. Return ONLY a JSON array of product IDs.
Format: ["id1", "id2", "id3", "id4", "id5"]`;

            const response = await this.ollama.generate({
                model: this.model,
                prompt: prompt,
            });

            // Parse recommendations
            let recommendedIds: string[] = [];
            try {
                const jsonMatch = response.response.match(/\[.*\]/s);
                if (jsonMatch) {
                    recommendedIds = JSON.parse(jsonMatch[0]);
                }
            } catch (parseError) {
                // Fallback: return first 5 similar products
                recommendedIds = similarProducts.slice(0, 5).map((p) => p.id);
            }

            const recommendations = similarProducts.filter((p) =>
                recommendedIds.includes(p.id),
            );

            return {
                success: true,
                message: 'Recommendations generated',
                data: recommendations,
                count: recommendations.length,
            };
        } catch (error) {
            // FALLBACK mechanism if Ollama fails
            this.logger.warn(`Recommendation AI failed (using fallback): ${error.message}`);

            return {
                success: true,
                message: 'Recommendations generated (fallback)',
                data: similarProducts.slice(0, 5),
                count: Math.min(similarProducts.length, 5),
            };
        }
    }

    /**
     * Generate Product Description - For admin use
     */
    async generateProductDescription(dto: GenerateDescriptionDto) {
        try {
            const prompt = `Generate a compelling product description for an e-commerce website.

Product Title: ${dto.title}
Category: ${dto.category || 'General'}
Features: ${dto.features || 'N/A'}

Create a professional, engaging description (2-3 paragraphs) that:
- Highlights key features and benefits
- Uses persuasive language
- Is SEO-friendly
- Is written in Uzbek language

Return only the description text, no additional formatting.`;

            const response = await this.ollama.generate({
                model: this.model,
                prompt: prompt,
            });

            return {
                success: true,
                message: 'Product description generated',
                data: {
                    description: response.response.trim(),
                },
            };
        } catch (error) {
            this.logger.error('Description generation error:', error);
            throw new BadRequestException('Failed to generate product description');
        }
    }

    /**
     * Health check - Verify Ollama is running
     */
    async healthCheck() {
        try {
            const response = await this.ollama.list();
            return {
                success: true,
                message: 'Ollama is running',
                data: {
                    models: response.models.map((m) => m.name),
                    currentModel: this.model,
                },
            };
        } catch (error) {
            return {
                success: false,
                message: 'Ollama is not running or not accessible',
                error: error.message,
            };
        }
    }
}

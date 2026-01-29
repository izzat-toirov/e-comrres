import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Context, Markup } from 'telegraf';

@Injectable()
export class TelegramService {
    constructor(private readonly prisma: PrismaService) { }

    async validateUser(telegramId: string) {
        const user = await this.prisma.user.findUnique({
            where: { telegramId },
        });
        return user;
    }

    async registerOrLogin(telegramId: string, phoneNumber: string, firstName: string) {
        // 1. Try to find user by telegramId
        let user = await this.validateUser(telegramId);
        if (user) return user;

        // 2. Try to find user by phone number
        // Clean phone number (remove + if exists)
        const cleanPhone = phoneNumber.replace('+', '');

        // Check both formats: with and without +
        user = await this.prisma.user.findFirst({
            where: {
                OR: [
                    { phoneNumber: phoneNumber },
                    { phoneNumber: `+${cleanPhone}` },
                    { phoneNumber: cleanPhone }
                ]
            }
        });

        if (user) {
            // Link telegramId to existing user
            return this.prisma.user.update({
                where: { id: user.id },
                data: { telegramId },
            });
        }

        // 3. Create new user if not found
        // Generate a random password or keep it null (requires schema change for optional password, 
        // but for now we'll set a default one or assume auth is bot-only)
        // Since password is required in schema, we set a default one.
        return this.prisma.user.create({
            data: {
                telegramId,
                phoneNumber,
                name: firstName,
                email: `${telegramId}@telegram.bot`, // Dummy email
                password: 'telegram_user_password', // Consider making this optional in schema later
                isActive: true,
            },
        });
    }

    async getProducts() {
        return this.prisma.product.findMany({
            take: 5,
            include: { images: true },
        });
    }

    getProductInlineKeyboard(productId: string) {
        return Markup.inlineKeyboard([
            [Markup.button.callback('➕ Add to Cart', `add_to_cart_${productId}`)],
        ]);
    }

    getWelcomeKeyboard() {
        return Markup.keyboard([
            [Markup.button.contactRequest('📱 Login / Register')],
        ]).resize().oneTime();
    }

    getMainMenuKeyboard() {
        return Markup.keyboard([
            ['🛍️ Shop', '🛒 Cart'],
            ['📦 My Orders', '👤 Profile'],
        ]).resize();
    }
}

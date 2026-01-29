import { Update, Ctx, Start, Help, On, Message, Action } from 'nestjs-telegraf';
import { Context } from 'telegraf';
import { TelegramService } from './telegram.service';

@Update()
export class TelegramUpdate {
    constructor(private readonly telegramService: TelegramService) { }

    @Start()
    async onStart(@Ctx() ctx: Context) {
        if (!ctx.from) return;
        const telegramId = ctx.from.id.toString();
        const user = await this.telegramService.validateUser(telegramId);

        if (user) {
            await ctx.reply(`Welcome back, ${user.name}! 👋`, this.telegramService.getMainMenuKeyboard());
        } else {
            await ctx.reply(
                'Welcome! Please share your contact to login or register. 📱',
                this.telegramService.getWelcomeKeyboard(),
            );
        }
    }

    @On('contact')
    async onContact(@Ctx() ctx: Context) {
        if (!ctx.from || !ctx.message || !('contact' in ctx.message)) return;
        const contact = (ctx.message as any).contact;
        const telegramId = ctx.from.id.toString();

        if (contact.user_id !== ctx.from.id) {
            await ctx.reply('Please share your own contact.');
            return;
        }

        await this.telegramService.registerOrLogin(telegramId, contact.phone_number, contact.first_name);
        await ctx.reply('Successfully logged in! ✅', this.telegramService.getMainMenuKeyboard());
    }

    @Help()
    async onHelp(@Ctx() ctx: Context) {
        await ctx.reply('Available commands:\n/start - Restart bot\n/help - Show this message');
    }

    @On('text')
    async onMessage(@Message('text') message: string, @Ctx() ctx: Context) {
        if (!ctx.from) return;
        // Handle Menu Actions
        switch (message) {
            case '🛍️ Shop':
                const products = await this.telegramService.getProducts();
                if (products.length === 0) {
                    await ctx.reply('No products available.');
                    return;
                }
                for (const product of products) {
                    let imageUrl = product.images[0]?.imageUrl || 'https://via.placeholder.com/150';
                    if (!imageUrl.startsWith('http')) {
                        // Assuming images are served statically from /public or similar
                        // You might need to adjust this based on your static file serving config
                        // For now we use the BACKEND_URL from env or default to localhost
                        const backendUrl = process.env.BACKEND_URL || 'http://localhost:3001';
                        // Ensure no double slashes if imageUrl starts with /
                        imageUrl = imageUrl.startsWith('/')
                            ? `${backendUrl}${imageUrl}`
                            : `${backendUrl}/${imageUrl}`;
                    }

                    await ctx.replyWithPhoto({ url: imageUrl }, {
                        caption: `${product.title}\nPrice: $${product.price}\n${product.description}`,
                        ...this.telegramService.getProductInlineKeyboard(product.id)
                    });
                }
                break;
            case '🛒 Cart':
                await ctx.reply('Opening cart... (Coming soon)');
                break;
            case '📦 My Orders':
                await ctx.reply('Fetching orders... (Coming soon)');
                break;
            case '👤 Profile':
                const telegramId = ctx.from.id.toString();
                const user = await this.telegramService.validateUser(telegramId);
                if (user) {
                    await ctx.reply(`Name: ${user.name}\nPhone: ${user.phoneNumber}\nStatus: ${user.isActive ? 'Active' : 'Inactive'}`);
                } else {
                    await ctx.reply('Please login first.');
                }
                break;
            default:
                await ctx.reply('Select an option from the menu.', this.telegramService.getMainMenuKeyboard());
        }
    }
}

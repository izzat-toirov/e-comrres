import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
  constructor(private mailerService: MailerService) {}

  async sendActivationMail(email: string, name: string, token: string) {
    const backendUrl = process.env.BACKEND_URL || 'http://localhost:3002';
    const activationLink = `${backendUrl}/public/activate.html?token=${token}`;

    await this.mailerService.sendMail({
      to: email,
      subject: 'Account Activation - Welcome to Our Platform',
      template: 'activation', // refers to activation.hbs template
      context: {
        name: name,
        activationLink: activationLink,
      },
    });
  }
}

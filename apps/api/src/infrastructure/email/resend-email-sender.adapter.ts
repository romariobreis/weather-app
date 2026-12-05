import { Injectable, Logger } from '@nestjs/common';
import {
  EmailSender,
  PasswordResetEmailInput,
} from '../../domain/ports/email-sender.port';

@Injectable()
export class ResendEmailSenderAdapter implements EmailSender {
  private readonly logger = new Logger(ResendEmailSenderAdapter.name);

  async sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void> {
    const apiKey = process.env.RESEND_API_KEY?.trim();

    if (!apiKey) {
      this.logger.log(
        `[DEV EmailSender] Password reset link for ${input.to}: ${input.resetUrl}`,
      );
      return;
    }

    const from =
      process.env.EMAIL_FROM?.trim() || 'Weather App <no-reply@weather-app.local>';

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [input.to],
        subject: 'Reset your Weather App password',
        text: `Hi ${input.recipientName},\n\nUse the link below to reset your Weather App password (valid for 1 hour):\n${input.resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
        html: `<p>Hi ${this.escapeHtml(input.recipientName)},</p><p>Use the link below to reset your Weather App password (valid for 1 hour):</p><p><a href="${this.escapeHtml(input.resetUrl)}">Reset password</a></p><p>If you did not request this, you can safely ignore this email.</p>`,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      throw new Error(
        `Resend API request failed with status ${response.status}: ${errorText}`,
      );
    }
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
}

import {
  EmailSender,
  PasswordResetEmailInput,
} from '../../src/domain/ports/email-sender.port';

export class FakeEmailSender implements EmailSender {
  readonly sentPasswordResetEmails: PasswordResetEmailInput[] = [];

  async sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void> {
    this.sentPasswordResetEmails.push(input);
  }

  clear(): void {
    this.sentPasswordResetEmails.length = 0;
  }

  get lastResetEmail(): PasswordResetEmailInput | undefined {
    return this.sentPasswordResetEmails[
      this.sentPasswordResetEmails.length - 1
    ];
  }

  extractTokenFromLastEmail(): string {
    const email = this.lastResetEmail;
    if (!email) {
      throw new Error('No password reset email was captured');
    }
    const url = new URL(email.resetUrl);
    const token = url.searchParams.get('token');
    if (!token) {
      throw new Error(`No token query parameter found in ${email.resetUrl}`);
    }
    return token;
  }
}

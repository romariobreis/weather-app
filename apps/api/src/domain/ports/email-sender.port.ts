export const EMAIL_SENDER_PORT = Symbol('EMAIL_SENDER_PORT');

export interface PasswordResetEmailInput {
  to: string;
  recipientName: string;
  resetUrl: string;
  expiresAt: Date;
}

export interface EmailSender {
  sendPasswordResetEmail(input: PasswordResetEmailInput): Promise<void>;
}

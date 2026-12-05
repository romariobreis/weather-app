import { computePasswordResetTokenExpiresAt } from '../../domain/policies/session-policy';
import { Clock } from '../../domain/ports/clock.port';
import { EmailSender } from '../../domain/ports/email-sender.port';
import { PasswordResetTokenRepository } from '../../domain/ports/password-reset-token.repository.port';
import { TokenService } from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { Email } from '../../domain/value-objects/email.vo';

export interface RequestPasswordResetInput {
  email: string;
}

export class RequestPasswordResetUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordResetTokenRepository: PasswordResetTokenRepository,
    private readonly tokenService: TokenService,
    private readonly emailSender: EmailSender,
    private readonly clock: Clock,
    private readonly appUrl: string,
  ) {}

  async execute(input: RequestPasswordResetInput): Promise<void> {
    const email = Email.create(input.email);
    const user = await this.userRepository.findByEmail(email.value);

    if (!user) {
      return;
    }

    const now = this.clock.now();
    const rawToken = this.tokenService.generateOpaqueToken();
    const tokenHash = this.tokenService.hashOpaqueToken(rawToken);
    const expiresAt = computePasswordResetTokenExpiresAt(now);

    await this.passwordResetTokenRepository.create({
      userId: user.id,
      tokenHash,
      expiresAt,
    });

    const normalizedBaseUrl = this.appUrl.replace(/\/+$/, '');
    const resetUrl = `${normalizedBaseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    await this.emailSender.sendPasswordResetEmail({
      to: user.email,
      recipientName: user.name,
      resetUrl,
      expiresAt,
    });
  }
}

import { InvalidPasswordResetTokenError } from '../../domain/errors/auth.errors';
import { Clock } from '../../domain/ports/clock.port';
import { PasswordHasher } from '../../domain/ports/password-hasher.port';
import { PasswordResetTokenRepository } from '../../domain/ports/password-reset-token.repository.port';
import { RefreshSessionRepository } from '../../domain/ports/refresh-session.repository.port';
import { TokenService } from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { StrongPassword } from '../../domain/value-objects/strong-password.vo';

export interface ResetPasswordInput {
  token: string;
  password: string;
}

export class ResetPasswordUseCase {
  constructor(
    private readonly passwordResetTokenRepository: PasswordResetTokenRepository,
    private readonly userRepository: UserRepository,
    private readonly refreshSessionRepository: RefreshSessionRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async execute(input: ResetPasswordInput): Promise<void> {
    const strongPassword = StrongPassword.create(input.password);

    const tokenHash = this.tokenService.hashOpaqueToken(input.token);
    const resetToken =
      await this.passwordResetTokenRepository.findByTokenHash(tokenHash);

    const now = this.clock.now();
    if (!resetToken || !resetToken.isUsable(now)) {
      throw new InvalidPasswordResetTokenError();
    }

    const markedUsed =
      await this.passwordResetTokenRepository.markAsUsedIfUnused(
        resetToken.id,
        now,
      );
    if (!markedUsed) {
      throw new InvalidPasswordResetTokenError();
    }

    const passwordHash = await this.passwordHasher.hash(strongPassword.value);
    await this.userRepository.updatePasswordHash(
      resetToken.userId,
      passwordHash,
    );
    await this.refreshSessionRepository.revokeAllForUser(
      resetToken.userId,
      now,
    );
  }
}

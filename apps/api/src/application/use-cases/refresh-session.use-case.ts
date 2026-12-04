import { User } from '../../domain/entities/user.entity';
import { InvalidRefreshSessionError } from '../../domain/errors/auth.errors';
import { computeAccessTokenExpiresAt } from '../../domain/policies/session-policy';
import { Clock } from '../../domain/ports/clock.port';
import { RefreshSessionRepository } from '../../domain/ports/refresh-session.repository.port';
import {
  SignedAccessToken,
  TokenService,
} from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';

export interface RefreshSessionResult {
  user: User;
  accessToken: SignedAccessToken;
}

export class RefreshSessionUseCase {
  constructor(
    private readonly refreshSessionRepository: RefreshSessionRepository,
    private readonly userRepository: UserRepository,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async execute(rawRefreshToken: string): Promise<RefreshSessionResult> {
    if (!rawRefreshToken) {
      throw new InvalidRefreshSessionError();
    }

    const tokenHash = this.tokenService.hashOpaqueToken(rawRefreshToken);
    const session =
      await this.refreshSessionRepository.findByTokenHash(tokenHash);

    const now = this.clock.now();
    if (!session || !session.isActive(now)) {
      throw new InvalidRefreshSessionError();
    }

    const user = await this.userRepository.findById(session.userId);
    if (!user) {
      throw new InvalidRefreshSessionError();
    }

    // Cap the new access token expiry at the absolute 24-hour session expiration.
    const accessExpiresAt = computeAccessTokenExpiresAt(now, session.expiresAt);
    const accessToken = this.tokenService.signAccessToken(
      { sub: user.id, email: user.email },
      now,
      accessExpiresAt,
    );

    return { user, accessToken };
  }
}

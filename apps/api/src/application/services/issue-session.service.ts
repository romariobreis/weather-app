import { User } from '../../domain/entities/user.entity';
import {
  computeAccessTokenExpiresAt,
  computeRefreshSessionExpiresAt,
  REFRESH_SESSION_TTL_MS,
} from '../../domain/policies/session-policy';
import { Clock } from '../../domain/ports/clock.port';
import { RefreshSessionRepository } from '../../domain/ports/refresh-session.repository.port';
import {
  SignedAccessToken,
  TokenService,
} from '../../domain/ports/token-service.port';

export interface IssuedRefreshToken {
  token: string;
  expiresAt: Date;
  maxAgeMs: number;
}

export interface IssuedSession {
  accessToken: SignedAccessToken;
  refreshToken: IssuedRefreshToken | null;
}

export class IssueSessionService {
  constructor(
    private readonly refreshSessionRepository: RefreshSessionRepository,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async issue(user: User, rememberMe: boolean): Promise<IssuedSession> {
    const now = this.clock.now();
    const accessExpiresAt = computeAccessTokenExpiresAt(now);
    const accessToken = this.tokenService.signAccessToken(
      { sub: user.id, email: user.email },
      now,
      accessExpiresAt,
    );

    let refreshToken: IssuedRefreshToken | null = null;
    if (rememberMe) {
      const rawRefreshToken = this.tokenService.generateOpaqueToken();
      const tokenHash = this.tokenService.hashOpaqueToken(rawRefreshToken);
      const refreshExpiresAt = computeRefreshSessionExpiresAt(now);

      await this.refreshSessionRepository.create({
        userId: user.id,
        tokenHash,
        expiresAt: refreshExpiresAt,
      });

      refreshToken = {
        token: rawRefreshToken,
        expiresAt: refreshExpiresAt,
        maxAgeMs: REFRESH_SESSION_TTL_MS,
      };
    }

    return { accessToken, refreshToken };
  }
}

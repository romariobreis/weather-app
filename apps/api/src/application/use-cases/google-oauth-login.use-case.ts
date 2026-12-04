import { User } from '../../domain/entities/user.entity';
import { GoogleOAuthError } from '../../domain/errors/auth.errors';
import {
  computeAccessTokenExpiresAt,
  computeRefreshSessionExpiresAt,
  REFRESH_SESSION_TTL_MS,
} from '../../domain/policies/session-policy';
import { Clock } from '../../domain/ports/clock.port';
import { GoogleOAuthProvider } from '../../domain/ports/google-oauth-provider.port';
import { RefreshSessionRepository } from '../../domain/ports/refresh-session.repository.port';
import {
  SignedAccessToken,
  TokenService,
} from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { Email } from '../../domain/value-objects/email.vo';
import { IssuedRefreshToken } from './login-user.use-case';

export interface GoogleOAuthLoginInput {
  code: string;
  rememberMe: boolean;
}

export interface GoogleOAuthLoginResult {
  user: User;
  accessToken: SignedAccessToken;
  refreshToken: IssuedRefreshToken | null;
}

export class GoogleOAuthLoginUseCase {
  constructor(
    private readonly googleOAuthProvider: GoogleOAuthProvider,
    private readonly userRepository: UserRepository,
    private readonly refreshSessionRepository: RefreshSessionRepository,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async execute(input: GoogleOAuthLoginInput): Promise<GoogleOAuthLoginResult> {
    const profile = await this.googleOAuthProvider.exchangeCodeForProfile(
      input.code,
    );

    if (!profile.emailVerified) {
      throw new GoogleOAuthError('Google email is not verified');
    }

    const email = Email.create(profile.email);

    let user = await this.userRepository.findByGoogleId(profile.googleId);

    if (!user) {
      const existingByEmail = await this.userRepository.findByEmail(
        email.value,
      );

      if (existingByEmail) {
        if (
          existingByEmail.googleId &&
          existingByEmail.googleId !== profile.googleId
        ) {
          throw new GoogleOAuthError(
            'Email is already linked to a different Google identity',
          );
        }

        user = await this.userRepository.linkGoogleId(
          existingByEmail.id,
          profile.googleId,
        );
      } else {
        const displayName =
          profile.name.trim() || email.value.split('@')[0] || 'User';

        user = await this.userRepository.create({
          name: displayName,
          email: email.value,
          passwordHash: null,
          googleId: profile.googleId,
        });
      }
    }

    const now = this.clock.now();
    const accessExpiresAt = computeAccessTokenExpiresAt(now);
    const accessToken = this.tokenService.signAccessToken(
      { sub: user.id, email: user.email },
      now,
      accessExpiresAt,
    );

    let refreshToken: IssuedRefreshToken | null = null;
    if (input.rememberMe) {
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

    return { user, accessToken, refreshToken };
  }
}

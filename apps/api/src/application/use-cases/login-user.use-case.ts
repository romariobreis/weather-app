import { User } from '../../domain/entities/user.entity';
import { InvalidCredentialsError } from '../../domain/errors/auth.errors';
import {
  computeAccessTokenExpiresAt,
  computeRefreshSessionExpiresAt,
  REFRESH_SESSION_TTL_MS,
} from '../../domain/policies/session-policy';
import { Clock } from '../../domain/ports/clock.port';
import { PasswordHasher } from '../../domain/ports/password-hasher.port';
import { RefreshSessionRepository } from '../../domain/ports/refresh-session.repository.port';
import {
  SignedAccessToken,
  TokenService,
} from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { Email } from '../../domain/value-objects/email.vo';

export interface LoginUserInput {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface IssuedRefreshToken {
  token: string;
  expiresAt: Date;
  maxAgeMs: number;
}

export interface LoginUserResult {
  user: User;
  accessToken: SignedAccessToken;
  refreshToken: IssuedRefreshToken | null;
}

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly refreshSessionRepository: RefreshSessionRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async execute(input: LoginUserInput): Promise<LoginUserResult> {
    let email: Email;
    try {
      email = Email.create(input.email);
    } catch {
      throw new InvalidCredentialsError();
    }

    const user = await this.userRepository.findByEmail(email.value);
    if (!user || !user.passwordHash) {
      throw new InvalidCredentialsError();
    }

    const validPassword = await this.passwordHasher.verify(
      input.password,
      user.passwordHash,
    );
    if (!validPassword) {
      throw new InvalidCredentialsError();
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

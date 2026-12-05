import { User } from '../../domain/entities/user.entity';
import { GoogleOAuthError } from '../../domain/errors/auth.errors';
import { GoogleOAuthProvider } from '../../domain/ports/google-oauth-provider.port';
import { SignedAccessToken } from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { Email } from '../../domain/value-objects/email.vo';
import {
  IssuedRefreshToken,
  IssueSessionService,
} from '../services/issue-session.service';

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
    private readonly issueSessionService: IssueSessionService,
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

    const { accessToken, refreshToken } = await this.issueSessionService.issue(
      user,
      input.rememberMe,
    );

    return { user, accessToken, refreshToken };
  }
}

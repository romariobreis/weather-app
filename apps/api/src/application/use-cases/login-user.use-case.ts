import { User } from '../../domain/entities/user.entity';
import { InvalidCredentialsError } from '../../domain/errors/auth.errors';
import { PasswordHasher } from '../../domain/ports/password-hasher.port';
import { SignedAccessToken } from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { Email } from '../../domain/value-objects/email.vo';
import {
  IssuedRefreshToken,
  IssueSessionService,
} from '../services/issue-session.service';

export type { IssuedRefreshToken };

export interface LoginUserInput {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface LoginUserResult {
  user: User;
  accessToken: SignedAccessToken;
  refreshToken: IssuedRefreshToken | null;
}

export class LoginUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly issueSessionService: IssueSessionService,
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

    const { accessToken, refreshToken } = await this.issueSessionService.issue(
      user,
      input.rememberMe,
    );

    return { user, accessToken, refreshToken };
  }
}

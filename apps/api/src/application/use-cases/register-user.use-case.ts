import { User } from '../../domain/entities/user.entity';
import { EmailAlreadyInUseError } from '../../domain/errors/auth.errors';
import { computeAccessTokenExpiresAt } from '../../domain/policies/session-policy';
import { Clock } from '../../domain/ports/clock.port';
import { PasswordHasher } from '../../domain/ports/password-hasher.port';
import {
  SignedAccessToken,
  TokenService,
} from '../../domain/ports/token-service.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { Email } from '../../domain/value-objects/email.vo';
import { StrongPassword } from '../../domain/value-objects/strong-password.vo';

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export interface RegisterUserResult {
  user: User;
  accessToken: SignedAccessToken;
}

export class RegisterUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
    private readonly clock: Clock,
  ) {}

  async execute(input: RegisterUserInput): Promise<RegisterUserResult> {
    const email = Email.create(input.email);
    const password = StrongPassword.create(input.password);
    const name = input.name.trim();

    const existing = await this.userRepository.findByEmail(email.value);
    if (existing) {
      throw new EmailAlreadyInUseError();
    }

    const passwordHash = await this.passwordHasher.hash(password.value);
    const user = await this.userRepository.create({
      name,
      email: email.value,
      passwordHash,
    });

    const now = this.clock.now();
    const expiresAt = computeAccessTokenExpiresAt(now);
    const accessToken = this.tokenService.signAccessToken(
      { sub: user.id, email: user.email },
      now,
      expiresAt,
    );

    return { user, accessToken };
  }
}

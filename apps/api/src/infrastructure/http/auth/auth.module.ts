import { Module } from '@nestjs/common';
import { GetCurrentUserUseCase } from '../../../application/use-cases/get-current-user.use-case';
import { GoogleOAuthLoginUseCase } from '../../../application/use-cases/google-oauth-login.use-case';
import { LoginUserUseCase } from '../../../application/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '../../../application/use-cases/logout-user.use-case';
import { RefreshSessionUseCase } from '../../../application/use-cases/refresh-session.use-case';
import { RegisterUserUseCase } from '../../../application/use-cases/register-user.use-case';
import { CLOCK_PORT, Clock } from '../../../domain/ports/clock.port';
import {
  GOOGLE_OAUTH_PROVIDER_PORT,
  GoogleOAuthProvider,
} from '../../../domain/ports/google-oauth-provider.port';
import {
  PASSWORD_HASHER_PORT,
  PasswordHasher,
} from '../../../domain/ports/password-hasher.port';
import {
  REFRESH_SESSION_REPOSITORY_PORT,
  RefreshSessionRepository,
} from '../../../domain/ports/refresh-session.repository.port';
import {
  TOKEN_SERVICE_PORT,
  TokenService,
} from '../../../domain/ports/token-service.port';
import {
  USER_REPOSITORY_PORT,
  UserRepository,
} from '../../../domain/ports/user.repository.port';
import { GoogleOAuthProviderAdapter } from '../../oauth/google-oauth-provider.adapter';
import { PrismaRefreshSessionRepository } from '../../persistence/prisma/prisma-refresh-session.repository';
import { PrismaUserRepository } from '../../persistence/prisma/prisma-user.repository';
import { JwtTokenServiceAdapter } from '../../security/jwt-token-service.adapter';
import { ScryptPasswordHasherAdapter } from '../../security/scrypt-password-hasher.adapter';
import { AuthController } from './auth.controller';
import { JwtAuthGuard } from './jwt-auth.guard';

@Module({
  controllers: [AuthController],
  providers: [
    {
      provide: USER_REPOSITORY_PORT,
      useClass: PrismaUserRepository,
    },
    {
      provide: REFRESH_SESSION_REPOSITORY_PORT,
      useClass: PrismaRefreshSessionRepository,
    },
    {
      provide: PASSWORD_HASHER_PORT,
      useClass: ScryptPasswordHasherAdapter,
    },
    {
      provide: TOKEN_SERVICE_PORT,
      useClass: JwtTokenServiceAdapter,
    },
    {
      provide: GOOGLE_OAUTH_PROVIDER_PORT,
      useClass: GoogleOAuthProviderAdapter,
    },
    {
      provide: RegisterUserUseCase,
      useFactory: (
        userRepository: UserRepository,
        passwordHasher: PasswordHasher,
        tokenService: TokenService,
        clock: Clock,
      ): RegisterUserUseCase =>
        new RegisterUserUseCase(
          userRepository,
          passwordHasher,
          tokenService,
          clock,
        ),
      inject: [
        USER_REPOSITORY_PORT,
        PASSWORD_HASHER_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: LoginUserUseCase,
      useFactory: (
        userRepository: UserRepository,
        refreshSessionRepository: RefreshSessionRepository,
        passwordHasher: PasswordHasher,
        tokenService: TokenService,
        clock: Clock,
      ): LoginUserUseCase =>
        new LoginUserUseCase(
          userRepository,
          refreshSessionRepository,
          passwordHasher,
          tokenService,
          clock,
        ),
      inject: [
        USER_REPOSITORY_PORT,
        REFRESH_SESSION_REPOSITORY_PORT,
        PASSWORD_HASHER_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: GoogleOAuthLoginUseCase,
      useFactory: (
        googleOAuthProvider: GoogleOAuthProvider,
        userRepository: UserRepository,
        refreshSessionRepository: RefreshSessionRepository,
        tokenService: TokenService,
        clock: Clock,
      ): GoogleOAuthLoginUseCase =>
        new GoogleOAuthLoginUseCase(
          googleOAuthProvider,
          userRepository,
          refreshSessionRepository,
          tokenService,
          clock,
        ),
      inject: [
        GOOGLE_OAUTH_PROVIDER_PORT,
        USER_REPOSITORY_PORT,
        REFRESH_SESSION_REPOSITORY_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: RefreshSessionUseCase,
      useFactory: (
        refreshSessionRepository: RefreshSessionRepository,
        userRepository: UserRepository,
        tokenService: TokenService,
        clock: Clock,
      ): RefreshSessionUseCase =>
        new RefreshSessionUseCase(
          refreshSessionRepository,
          userRepository,
          tokenService,
          clock,
        ),
      inject: [
        REFRESH_SESSION_REPOSITORY_PORT,
        USER_REPOSITORY_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: LogoutUserUseCase,
      useFactory: (
        refreshSessionRepository: RefreshSessionRepository,
        tokenService: TokenService,
        clock: Clock,
      ): LogoutUserUseCase =>
        new LogoutUserUseCase(refreshSessionRepository, tokenService, clock),
      inject: [
        REFRESH_SESSION_REPOSITORY_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: GetCurrentUserUseCase,
      useFactory: (userRepository: UserRepository): GetCurrentUserUseCase =>
        new GetCurrentUserUseCase(userRepository),
      inject: [USER_REPOSITORY_PORT],
    },
    JwtAuthGuard,
  ],
  exports: [
    JwtAuthGuard,
    TOKEN_SERVICE_PORT,
    USER_REPOSITORY_PORT,
    REFRESH_SESSION_REPOSITORY_PORT,
  ],
})
export class AuthModule {}

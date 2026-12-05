import { Module } from '@nestjs/common';
import { IssueSessionService } from '../../../application/services/issue-session.service';
import { GetCurrentUserUseCase } from '../../../application/use-cases/get-current-user.use-case';
import { GoogleOAuthLoginUseCase } from '../../../application/use-cases/google-oauth-login.use-case';
import { LoginUserUseCase } from '../../../application/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '../../../application/use-cases/logout-user.use-case';
import { RefreshSessionUseCase } from '../../../application/use-cases/refresh-session.use-case';
import { RegisterUserUseCase } from '../../../application/use-cases/register-user.use-case';
import { RequestPasswordResetUseCase } from '../../../application/use-cases/request-password-reset.use-case';
import { ResetPasswordUseCase } from '../../../application/use-cases/reset-password.use-case';
import { StartGoogleOAuthUseCase } from '../../../application/use-cases/start-google-oauth.use-case';
import { CLOCK_PORT, Clock } from '../../../domain/ports/clock.port';
import {
  EMAIL_SENDER_PORT,
  EmailSender,
} from '../../../domain/ports/email-sender.port';
import {
  GOOGLE_OAUTH_PROVIDER_PORT,
  GoogleOAuthProvider,
} from '../../../domain/ports/google-oauth-provider.port';
import {
  PASSWORD_HASHER_PORT,
  PasswordHasher,
} from '../../../domain/ports/password-hasher.port';
import {
  PASSWORD_RESET_TOKEN_REPOSITORY_PORT,
  PasswordResetTokenRepository,
} from '../../../domain/ports/password-reset-token.repository.port';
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
import { ResendEmailSenderAdapter } from '../../email/resend-email-sender.adapter';
import { GoogleOAuthProviderAdapter } from '../../oauth/google-oauth-provider.adapter';
import { PrismaPasswordResetTokenRepository } from '../../persistence/prisma/prisma-password-reset-token.repository';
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
      provide: PASSWORD_RESET_TOKEN_REPOSITORY_PORT,
      useClass: PrismaPasswordResetTokenRepository,
    },
    {
      provide: EMAIL_SENDER_PORT,
      useClass: ResendEmailSenderAdapter,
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
      provide: IssueSessionService,
      useFactory: (
        refreshSessionRepository: RefreshSessionRepository,
        tokenService: TokenService,
        clock: Clock,
      ): IssueSessionService =>
        new IssueSessionService(refreshSessionRepository, tokenService, clock),
      inject: [
        REFRESH_SESSION_REPOSITORY_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: LoginUserUseCase,
      useFactory: (
        userRepository: UserRepository,
        passwordHasher: PasswordHasher,
        issueSessionService: IssueSessionService,
      ): LoginUserUseCase =>
        new LoginUserUseCase(
          userRepository,
          passwordHasher,
          issueSessionService,
        ),
      inject: [USER_REPOSITORY_PORT, PASSWORD_HASHER_PORT, IssueSessionService],
    },
    {
      provide: StartGoogleOAuthUseCase,
      useFactory: (
        googleOAuthProvider: GoogleOAuthProvider,
        tokenService: TokenService,
      ): StartGoogleOAuthUseCase =>
        new StartGoogleOAuthUseCase(googleOAuthProvider, tokenService),
      inject: [GOOGLE_OAUTH_PROVIDER_PORT, TOKEN_SERVICE_PORT],
    },
    {
      provide: GoogleOAuthLoginUseCase,
      useFactory: (
        googleOAuthProvider: GoogleOAuthProvider,
        userRepository: UserRepository,
        issueSessionService: IssueSessionService,
      ): GoogleOAuthLoginUseCase =>
        new GoogleOAuthLoginUseCase(
          googleOAuthProvider,
          userRepository,
          issueSessionService,
        ),
      inject: [
        GOOGLE_OAUTH_PROVIDER_PORT,
        USER_REPOSITORY_PORT,
        IssueSessionService,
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
    {
      provide: RequestPasswordResetUseCase,
      useFactory: (
        userRepository: UserRepository,
        passwordResetTokenRepository: PasswordResetTokenRepository,
        tokenService: TokenService,
        emailSender: EmailSender,
        clock: Clock,
      ): RequestPasswordResetUseCase =>
        new RequestPasswordResetUseCase(
          userRepository,
          passwordResetTokenRepository,
          tokenService,
          emailSender,
          clock,
          process.env.APP_URL || 'http://localhost:3000',
        ),
      inject: [
        USER_REPOSITORY_PORT,
        PASSWORD_RESET_TOKEN_REPOSITORY_PORT,
        TOKEN_SERVICE_PORT,
        EMAIL_SENDER_PORT,
        CLOCK_PORT,
      ],
    },
    {
      provide: ResetPasswordUseCase,
      useFactory: (
        passwordResetTokenRepository: PasswordResetTokenRepository,
        userRepository: UserRepository,
        refreshSessionRepository: RefreshSessionRepository,
        passwordHasher: PasswordHasher,
        tokenService: TokenService,
        clock: Clock,
      ): ResetPasswordUseCase =>
        new ResetPasswordUseCase(
          passwordResetTokenRepository,
          userRepository,
          refreshSessionRepository,
          passwordHasher,
          tokenService,
          clock,
        ),
      inject: [
        PASSWORD_RESET_TOKEN_REPOSITORY_PORT,
        USER_REPOSITORY_PORT,
        REFRESH_SESSION_REPOSITORY_PORT,
        PASSWORD_HASHER_PORT,
        TOKEN_SERVICE_PORT,
        CLOCK_PORT,
      ],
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

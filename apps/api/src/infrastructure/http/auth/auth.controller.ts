import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { GetCurrentUserUseCase } from '../../../application/use-cases/get-current-user.use-case';
import { LoginUserUseCase } from '../../../application/use-cases/login-user.use-case';
import { LogoutUserUseCase } from '../../../application/use-cases/logout-user.use-case';
import { RefreshSessionUseCase } from '../../../application/use-cases/refresh-session.use-case';
import { RegisterUserUseCase } from '../../../application/use-cases/register-user.use-case';
import { RequestPasswordResetUseCase } from '../../../application/use-cases/request-password-reset.use-case';
import { ResetPasswordUseCase } from '../../../application/use-cases/reset-password.use-case';
import {
  EmailAlreadyInUseError,
  InvalidCredentialsError,
  InvalidEmailError,
  InvalidPasswordResetTokenError,
  InvalidRefreshSessionError,
  UserNotFoundError,
  WeakPasswordError,
} from '../../../domain/errors/auth.errors';
import { AccessTokenPayload } from '../../../domain/ports/token-service.port';
import {
  clearAuthCookies,
  REFRESH_TOKEN_COOKIE,
  setAccessTokenCookie,
  setRefreshTokenCookie,
} from './auth-cookie.helper';
import { CurrentUser } from './current-user.decorator';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { toUserResponse, UserResponseDto } from './user-response.mapper';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUserUseCase: RegisterUserUseCase,
    private readonly loginUserUseCase: LoginUserUseCase,
    private readonly refreshSessionUseCase: RefreshSessionUseCase,
    private readonly logoutUserUseCase: LogoutUserUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase,
    private readonly requestPasswordResetUseCase: RequestPasswordResetUseCase,
    private readonly resetPasswordUseCase: ResetPasswordUseCase,
  ) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() dto: RegisterDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: UserResponseDto }> {
    try {
      const result = await this.registerUserUseCase.execute({
        name: dto.name,
        email: dto.email,
        password: dto.password,
      });

      setAccessTokenCookie(
        res,
        result.accessToken.token,
        result.accessToken.maxAgeMs,
      );

      return { user: toUserResponse(result.user) };
    } catch (error) {
      if (error instanceof EmailAlreadyInUseError) {
        throw new ConflictException(error.message);
      }
      if (
        error instanceof InvalidEmailError ||
        error instanceof WeakPasswordError
      ) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: UserResponseDto }> {
    try {
      const result = await this.loginUserUseCase.execute({
        email: dto.email,
        password: dto.password,
        rememberMe: dto.rememberMe ?? false,
      });

      setAccessTokenCookie(
        res,
        result.accessToken.token,
        result.accessToken.maxAgeMs,
      );

      if (result.refreshToken) {
        setRefreshTokenCookie(
          res,
          result.refreshToken.token,
          result.refreshToken.maxAgeMs,
        );
      }

      return { user: toUserResponse(result.user) };
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ user: UserResponseDto }> {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const rawRefreshToken = cookies?.[REFRESH_TOKEN_COOKIE];

    if (typeof rawRefreshToken !== 'string' || rawRefreshToken.length === 0) {
      throw new UnauthorizedException('Refresh token is required');
    }

    try {
      const result = await this.refreshSessionUseCase.execute(rawRefreshToken);

      setAccessTokenCookie(
        res,
        result.accessToken.token,
        result.accessToken.maxAgeMs,
      );

      return { user: toUserResponse(result.user) };
    } catch (error) {
      if (error instanceof InvalidRefreshSessionError) {
        throw new UnauthorizedException(error.message);
      }
      throw error;
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<{ ok: true }> {
    const cookies = req.cookies as Record<string, unknown> | undefined;
    const rawRefreshToken =
      typeof cookies?.[REFRESH_TOKEN_COOKIE] === 'string'
        ? cookies[REFRESH_TOKEN_COOKIE]
        : undefined;

    await this.logoutUserUseCase.execute(rawRefreshToken);
    clearAuthCookies(res);

    return { ok: true };
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
  ): Promise<{ message: string }> {
    try {
      await this.requestPasswordResetUseCase.execute({ email: dto.email });
    } catch (error) {
      if (error instanceof InvalidEmailError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }

    return {
      message:
        'If an account with that email exists, a password reset link has been sent.',
    };
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  async resetPassword(
    @Body() dto: ResetPasswordDto,
  ): Promise<{ message: string }> {
    try {
      await this.resetPasswordUseCase.execute({
        token: dto.token,
        password: dto.password,
      });
    } catch (error) {
      if (
        error instanceof WeakPasswordError ||
        error instanceof InvalidPasswordResetTokenError
      ) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }

    return {
      message: 'Password has been reset successfully.',
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async me(
    @CurrentUser() payload: AccessTokenPayload,
  ): Promise<{ user: UserResponseDto }> {
    try {
      const user = await this.getCurrentUserUseCase.execute(payload.sub);
      return { user: toUserResponse(user) };
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        throw new UnauthorizedException('User not found');
      }
      throw error;
    }
  }
}

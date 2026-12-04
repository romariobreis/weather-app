import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Request } from 'express';
import { CLOCK_PORT, Clock } from '../../../domain/ports/clock.port';
import {
  AccessTokenPayload,
  TOKEN_SERVICE_PORT,
  TokenService,
} from '../../../domain/ports/token-service.port';
import { ACCESS_TOKEN_COOKIE } from './auth-cookie.helper';

export interface AuthenticatedRequest extends Request {
  user?: AccessTokenPayload;
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(TOKEN_SERVICE_PORT)
    private readonly tokenService: TokenService,
    @Inject(CLOCK_PORT)
    private readonly clock: Clock,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const cookies = request.cookies as Record<string, unknown> | undefined;
    const token = cookies?.[ACCESS_TOKEN_COOKIE];

    if (typeof token !== 'string' || token.length === 0) {
      throw new UnauthorizedException('Authentication required');
    }

    const payload = this.tokenService.verifyAccessToken(
      token,
      this.clock.now(),
    );
    if (!payload) {
      throw new UnauthorizedException('Invalid or expired access token');
    }

    request.user = payload;
    return true;
  }
}

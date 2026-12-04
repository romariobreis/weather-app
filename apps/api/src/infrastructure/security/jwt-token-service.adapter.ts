import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHash, randomBytes } from 'node:crypto';
import jwt from 'jsonwebtoken';
import {
  AccessTokenPayload,
  SignedAccessToken,
  TokenService,
} from '../../domain/ports/token-service.port';

@Injectable()
export class JwtTokenServiceAdapter implements TokenService {
  private readonly secret: string;

  constructor(private readonly configService: ConfigService) {
    this.secret =
      this.configService.get<string>('JWT_SECRET') ||
      'dev-insecure-jwt-secret-change-in-production';
  }

  signAccessToken(
    payload: AccessTokenPayload,
    now: Date,
    expiresAt: Date,
  ): SignedAccessToken {
    const iat = Math.floor(now.getTime() / 1000);
    const exp = Math.floor(expiresAt.getTime() / 1000);
    const maxAgeMs = Math.max(0, expiresAt.getTime() - now.getTime());

    const token = jwt.sign(
      {
        sub: payload.sub,
        email: payload.email,
        iat,
        exp,
      },
      this.secret,
      { algorithm: 'HS256' },
    );

    return { token, expiresAt, maxAgeMs };
  }

  verifyAccessToken(token: string, now: Date): AccessTokenPayload | null {
    try {
      const clockTimestamp = Math.floor(now.getTime() / 1000);
      const decoded = jwt.verify(token, this.secret, {
        algorithms: ['HS256'],
        clockTimestamp,
      });

      if (
        typeof decoded !== 'object' ||
        decoded === null ||
        typeof decoded.sub !== 'string' ||
        typeof (decoded as Record<string, unknown>).email !== 'string'
      ) {
        return null;
      }

      return {
        sub: decoded.sub,
        email: (decoded as Record<string, unknown>).email as string,
      };
    } catch {
      return null;
    }
  }

  generateOpaqueToken(): string {
    return randomBytes(32).toString('hex');
  }

  hashOpaqueToken(rawToken: string): string {
    return createHash('sha256').update(rawToken).digest('hex');
  }
}

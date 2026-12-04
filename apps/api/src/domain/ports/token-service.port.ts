export const TOKEN_SERVICE_PORT = Symbol('TOKEN_SERVICE_PORT');

export interface AccessTokenPayload {
  sub: string;
  email: string;
}

export interface SignedAccessToken {
  token: string;
  expiresAt: Date;
  maxAgeMs: number;
}

export interface TokenService {
  signAccessToken(
    payload: AccessTokenPayload,
    now: Date,
    expiresAt: Date,
  ): SignedAccessToken;
  verifyAccessToken(token: string, now: Date): AccessTokenPayload | null;
  generateOpaqueToken(): string;
  hashOpaqueToken(rawToken: string): string;
}

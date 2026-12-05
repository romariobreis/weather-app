import { Response } from 'express';

export const ACCESS_TOKEN_COOKIE = 'access_token';
export const REFRESH_TOKEN_COOKIE = 'refresh_token';
export const OAUTH_STATE_COOKIE = 'oauth_state';

function isSecureCookie(): boolean {
  return process.env.NODE_ENV === 'production';
}

export function setAccessTokenCookie(
  res: Response,
  token: string,
  maxAgeMs: number,
): void {
  res.cookie(ACCESS_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/',
    maxAge: maxAgeMs,
  });
}

export function setRefreshTokenCookie(
  res: Response,
  token: string,
  maxAgeMs: number,
): void {
  res.cookie(REFRESH_TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/api/auth',
    maxAge: maxAgeMs,
  });
}

export function clearRefreshTokenCookie(res: Response): void {
  res.clearCookie(REFRESH_TOKEN_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/api/auth',
  });
}

export function clearAuthCookies(res: Response): void {
  res.clearCookie(ACCESS_TOKEN_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/',
  });
  clearRefreshTokenCookie(res);
}

export function setOAuthStateCookie(
  res: Response,
  value: string,
  maxAgeMs: number,
): void {
  res.cookie(OAUTH_STATE_COOKIE, value, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/api/auth/google',
    maxAge: maxAgeMs,
  });
}

export function clearOAuthStateCookie(res: Response): void {
  res.clearCookie(OAUTH_STATE_COOKIE, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isSecureCookie(),
    path: '/api/auth/google',
  });
}

export const ACCESS_TOKEN_TTL_MS = 15 * 60 * 1000;
export const REFRESH_SESSION_TTL_MS = 24 * 60 * 60 * 1000;
export const PASSWORD_RESET_TOKEN_TTL_MS = 60 * 60 * 1000;
export const OAUTH_STATE_TTL_MS = 10 * 60 * 1000;

export function computeAccessTokenExpiresAt(
  now: Date,
  absoluteCap?: Date,
): Date {
  const defaultExpiresMs = now.getTime() + ACCESS_TOKEN_TTL_MS;
  if (!absoluteCap) {
    return new Date(defaultExpiresMs);
  }
  return new Date(Math.min(defaultExpiresMs, absoluteCap.getTime()));
}

export function computeRefreshSessionExpiresAt(now: Date): Date {
  return new Date(now.getTime() + REFRESH_SESSION_TTL_MS);
}

export function computePasswordResetTokenExpiresAt(now: Date): Date {
  return new Date(now.getTime() + PASSWORD_RESET_TOKEN_TTL_MS);
}

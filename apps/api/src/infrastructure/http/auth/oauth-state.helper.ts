import { createHmac, timingSafeEqual } from 'node:crypto';

export interface OAuthStatePayload {
  state: string;
  rememberMe: boolean;
}

function getSigningSecret(): string {
  return (
    process.env.JWT_SECRET || 'dev-insecure-jwt-secret-change-in-production'
  );
}

function sign(encodedPayload: string, secret: string): string {
  return createHmac('sha256', secret).update(encodedPayload).digest('base64url');
}

export function serializeOAuthStateCookie(
  payload: OAuthStatePayload,
  secret: string = getSigningSecret(),
): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString(
    'base64url',
  );
  const signature = sign(encodedPayload, secret);
  return `${encodedPayload}.${signature}`;
}

export function parseOAuthStateCookie(
  rawCookie: string,
  secret: string = getSigningSecret(),
): OAuthStatePayload | null {
  const parts = rawCookie.split('.');
  if (parts.length !== 2) {
    return null;
  }

  const [encodedPayload, receivedSignature] = parts;
  if (!encodedPayload || !receivedSignature) {
    return null;
  }

  const expectedSignature = sign(encodedPayload, secret);
  const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
  const receivedBuffer = Buffer.from(receivedSignature, 'utf8');

  if (
    expectedBuffer.length !== receivedBuffer.length ||
    !timingSafeEqual(expectedBuffer, receivedBuffer)
  ) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as unknown;

    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      typeof (parsed as Record<string, unknown>).state !== 'string' ||
      typeof (parsed as Record<string, unknown>).rememberMe !== 'boolean'
    ) {
      return null;
    }

    return {
      state: (parsed as Record<string, unknown>).state as string,
      rememberMe: (parsed as Record<string, unknown>).rememberMe as boolean,
    };
  } catch {
    return null;
  }
}

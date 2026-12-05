import request from 'supertest';
import { CLOCK_PORT } from '../src/domain/ports/clock.port';
import {
  GOOGLE_OAUTH_PROVIDER_PORT,
  GoogleOAuthProvider,
  GoogleProfile,
} from '../src/domain/ports/google-oauth-provider.port';
import { createTestApp, TestAppContext } from './helpers/create-test-app';
import { FakeClock } from './helpers/fake-clock';

function getSetCookies(
  headers: Record<string, string | string[] | undefined>,
): string[] {
  const raw = headers['set-cookie'];
  if (!raw) {
    return [];
  }
  return Array.isArray(raw) ? raw : [raw];
}

function extractCookie(setCookies: string[], name: string): string | undefined {
  return setCookies.find((cookie) => cookie.startsWith(`${name}=`));
}

function toCookieHeader(setCookies: string[]): string {
  return setCookies.map((cookie) => cookie.split(';')[0]).join('; ');
}

class FakeGoogleOAuthProvider implements GoogleOAuthProvider {
  private readonly profilesByCode = new Map<string, GoogleProfile>();
  private readonly errorsByCode = new Map<string, Error>();

  registerCode(code: string, profile: GoogleProfile): void {
    this.errorsByCode.delete(code);
    this.profilesByCode.set(code, profile);
  }

  registerError(code: string, error: Error): void {
    this.profilesByCode.delete(code);
    this.errorsByCode.set(code, error);
  }

  reset(): void {
    this.profilesByCode.clear();
    this.errorsByCode.clear();
  }

  buildAuthorizationUrl(state: string): string {
    const params = new URLSearchParams({
      client_id: 'test-google-client-id',
      redirect_uri: 'http://localhost:3000/api/auth/google/callback',
      response_type: 'code',
      scope: 'openid email profile',
      state,
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  exchangeCodeForProfile(code: string): Promise<GoogleProfile> {
    const error = this.errorsByCode.get(code);
    if (error) {
      return Promise.reject(error);
    }

    const profile = this.profilesByCode.get(code);
    if (!profile) {
      return Promise.reject(new Error(`Unknown OAuth code: ${code}`));
    }

    return Promise.resolve(profile);
  }
}

describe('Google OAuth Sign-In (HTTP seam)', () => {
  let ctx: TestAppContext;
  let clock: FakeClock;
  let googleProvider: FakeGoogleOAuthProvider;

  beforeAll(async () => {
    clock = new FakeClock(new Date('2026-04-01T12:00:00.000Z'));
    googleProvider = new FakeGoogleOAuthProvider();

    ctx = await createTestApp((builder) =>
      builder
        .overrideProvider(CLOCK_PORT)
        .useValue(clock)
        .overrideProvider(GOOGLE_OAUTH_PROVIDER_PORT)
        .useValue(googleProvider),
    );
  });

  beforeEach(async () => {
    clock.set(new Date('2026-04-01T12:00:00.000Z'));
    googleProvider.reset();

    await ctx.prisma.user.deleteMany({
      where: {
        OR: [
          { email: { startsWith: 'oauth-' } },
          { googleId: { startsWith: 'google-oauth-test-' } },
        ],
      },
    });
  });

  afterAll(async () => {
    if (ctx) {
      await ctx.prisma.user.deleteMany({
        where: {
          OR: [
            { email: { startsWith: 'oauth-' } },
            { googleId: { startsWith: 'google-oauth-test-' } },
          ],
        },
      });
      await ctx.close();
    }
  });

  describe('GET /api/auth/google', () => {
    it('redirects to Google authorization URL with state and sets a short-lived HttpOnly oauth_state cookie', async () => {
      const response = await request(ctx.app.getHttpServer())
        .get('/api/auth/google?rememberMe=true')
        .expect(302);

      const location = response.headers.location;
      expect(location).toBeDefined();

      const redirectUrl = new URL(location);
      expect(redirectUrl.origin).toBe('https://accounts.google.com');
      expect(redirectUrl.pathname).toBe('/o/oauth2/v2/auth');
      expect(redirectUrl.searchParams.get('state')).toBeTruthy();

      const setCookies = getSetCookies(response.headers);
      const stateCookie = extractCookie(setCookies, 'oauth_state');
      expect(stateCookie).toBeDefined();
      expect(stateCookie).toContain('HttpOnly');
      expect(stateCookie).toContain('SameSite=Lax');
      expect(stateCookie).toContain('Max-Age=600');
    });

    it('rejects invalid rememberMe query values with 400 Bad Request', async () => {
      await request(ctx.app.getHttpServer())
        .get('/api/auth/google?rememberMe=not-a-boolean')
        .expect(400);
    });
  });

  describe('GET /api/auth/google/callback', () => {
    async function startOAuthFlow(rememberMe: boolean): Promise<{
      state: string;
      stateCookieHeader: string;
    }> {
      const startResponse = await request(ctx.app.getHttpServer())
        .get(`/api/auth/google?rememberMe=${rememberMe ? 'true' : 'false'}`)
        .expect(302);

      const redirectUrl = new URL(startResponse.headers.location);
      const state = redirectUrl.searchParams.get('state') ?? '';
      const setCookies = getSetCookies(startResponse.headers);
      const stateCookie = extractCookie(setCookies, 'oauth_state');
      expect(stateCookie).toBeDefined();

      return {
        state,
        stateCookieHeader: toCookieHeader([stateCookie!]),
      };
    }

    it('creates a new User, clears oauth_state, sets a 15-minute access cookie when rememberMe is false, and redirects to /dashboard', async () => {
      const { state, stateCookieHeader } = await startOAuthFlow(false);

      googleProvider.registerCode('new-user-code', {
        googleId: 'google-oauth-test-new-1',
        email: 'OAuth-NewUser@Example.com',
        emailVerified: true,
        name: 'Carlos Pereira',
      });

      const callbackResponse = await request(ctx.app.getHttpServer())
        .get(`/api/auth/google/callback?code=new-user-code&state=${state}`)
        .set('Cookie', stateCookieHeader)
        .expect(302);

      expect(callbackResponse.headers.location).toBe('/dashboard');

      const setCookies = getSetCookies(callbackResponse.headers);
      const accessCookie = extractCookie(setCookies, 'access_token');
      const refreshCookie = extractCookie(setCookies, 'refresh_token');
      const clearedStateCookie = extractCookie(setCookies, 'oauth_state');

      expect(accessCookie).toBeDefined();
      expect(accessCookie).toContain('HttpOnly');
      expect(accessCookie).toContain('SameSite=Lax');
      expect(accessCookie).toContain('Max-Age=900');
      expect(refreshCookie).toBeDefined();
      expect(refreshCookie).toContain('refresh_token=;');
      expect(clearedStateCookie).toBeDefined();
      expect(clearedStateCookie).toContain('oauth_state=;');

      const authCookieHeader = toCookieHeader([accessCookie!]);

      const meResponse = await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', authCookieHeader)
        .expect(200);

      expect(meResponse.body).toMatchObject({
        user: {
          name: 'Carlos Pereira',
          email: 'oauth-newuser@example.com',
          temperatureUnit: 'CELSIUS',
          language: 'PT_BR',
          theme: 'DARK',
        },
      });

      // Valid at 14m59s
      clock.advanceMs(14 * 60 * 1000 + 59 * 1000);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', authCookieHeader)
        .expect(200);

      // Expired at 15m01s
      clock.advanceMs(2000);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', authCookieHeader)
        .expect(401);
    });

    it('auto-links Google identity to an existing email/password User with the same verified email', async () => {
      const registerResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Ana Costa',
          email: 'oauth-existing@example.com',
          password: 'Strong1!Password',
        })
        .expect(201);

      const existingUserId = registerResponse.body.user.id as string;

      const { state, stateCookieHeader } = await startOAuthFlow(false);
      googleProvider.registerCode('link-code', {
        googleId: 'google-oauth-test-linked-1',
        email: 'OAUTH-EXISTING@example.com',
        emailVerified: true,
        name: 'Ana Costa (Google)',
      });

      const callbackResponse = await request(ctx.app.getHttpServer())
        .get(`/api/auth/google/callback?code=link-code&state=${state}`)
        .set('Cookie', stateCookieHeader)
        .expect(302);

      expect(callbackResponse.headers.location).toBe('/dashboard');

      const setCookies = getSetCookies(callbackResponse.headers);
      const accessCookie = extractCookie(setCookies, 'access_token');
      expect(accessCookie).toBeDefined();

      const meResponse = await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader([accessCookie!]))
        .expect(200);

      // Must be the exact same User ID (not a duplicate User)
      expect(meResponse.body.user.id).toBe(existingUserId);
      expect(meResponse.body.user.email).toBe('oauth-existing@example.com');

      // Repeat Google login resolves the same linked User by googleId
      const repeatFlow = await startOAuthFlow(false);
      googleProvider.registerCode('repeat-link-code', {
        googleId: 'google-oauth-test-linked-1',
        email: 'oauth-existing@example.com',
        emailVerified: true,
        name: 'Ana Costa (Google)',
      });

      const repeatCallback = await request(ctx.app.getHttpServer())
        .get(
          `/api/auth/google/callback?code=repeat-link-code&state=${repeatFlow.state}`,
        )
        .set('Cookie', repeatFlow.stateCookieHeader)
        .expect(302);

      const repeatAccessCookie = extractCookie(
        getSetCookies(repeatCallback.headers),
        'access_token',
      );
      const repeatMe = await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader([repeatAccessCookie!]))
        .expect(200);

      expect(repeatMe.body.user.id).toBe(existingUserId);

      // Original email/password login still works
      await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'oauth-existing@example.com',
          password: 'Strong1!Password',
          rememberMe: false,
        })
        .expect(200);
    });

    it('rejects invalid state, missing state cookie, unverified email, and provider errors by redirecting to /login?error=oauth_failed', async () => {
      const { state, stateCookieHeader } = await startOAuthFlow(false);

      // 1. State mismatch
      const mismatchResponse = await request(ctx.app.getHttpServer())
        .get('/api/auth/google/callback?code=any-code&state=wrong-state')
        .set('Cookie', stateCookieHeader)
        .expect(302);

      expect(mismatchResponse.headers.location).toBe(
        '/login?error=oauth_failed',
      );
      const mismatchCookies = getSetCookies(mismatchResponse.headers);
      expect(extractCookie(mismatchCookies, 'access_token')).toBeUndefined();
      expect(extractCookie(mismatchCookies, 'refresh_token')).toBeUndefined();
      expect(extractCookie(mismatchCookies, 'oauth_state')).toContain(
        'oauth_state=;',
      );

      // 2. Missing state cookie
      const missingCookieResponse = await request(ctx.app.getHttpServer())
        .get(`/api/auth/google/callback?code=any-code&state=${state}`)
        .expect(302);

      expect(missingCookieResponse.headers.location).toBe(
        '/login?error=oauth_failed',
      );
      expect(
        extractCookie(
          getSetCookies(missingCookieResponse.headers),
          'access_token',
        ),
      ).toBeUndefined();

      // 3. Unverified Google email
      const unverifiedFlow = await startOAuthFlow(false);
      googleProvider.registerCode('unverified-code', {
        googleId: 'google-oauth-test-unverified',
        email: 'oauth-unverified@example.com',
        emailVerified: false,
        name: 'Unverified User',
      });

      const unverifiedResponse = await request(ctx.app.getHttpServer())
        .get(
          `/api/auth/google/callback?code=unverified-code&state=${unverifiedFlow.state}`,
        )
        .set('Cookie', unverifiedFlow.stateCookieHeader)
        .expect(302);

      expect(unverifiedResponse.headers.location).toBe(
        '/login?error=oauth_failed',
      );
      expect(
        extractCookie(
          getSetCookies(unverifiedResponse.headers),
          'access_token',
        ),
      ).toBeUndefined();

      // 4. Provider error
      const errorFlow = await startOAuthFlow(false);
      googleProvider.registerError(
        'provider-error-code',
        new Error('Google unavailable'),
      );

      const errorResponse = await request(ctx.app.getHttpServer())
        .get(
          `/api/auth/google/callback?code=provider-error-code&state=${errorFlow.state}`,
        )
        .set('Cookie', errorFlow.stateCookieHeader)
        .expect(302);

      expect(errorResponse.headers.location).toBe('/login?error=oauth_failed');
      expect(
        extractCookie(getSetCookies(errorResponse.headers), 'access_token'),
      ).toBeUndefined();
    });

    it('issues a 24-hour absolute refresh session when rememberMe is true and caps/expires at 24 hours', async () => {
      const { state, stateCookieHeader } = await startOAuthFlow(true);

      googleProvider.registerCode('remember-me-code', {
        googleId: 'google-oauth-test-remember-1',
        email: 'oauth-remember@example.com',
        emailVerified: true,
        name: 'Bruno Lima',
      });

      const callbackResponse = await request(ctx.app.getHttpServer())
        .get(`/api/auth/google/callback?code=remember-me-code&state=${state}`)
        .set('Cookie', stateCookieHeader)
        .expect(302);

      expect(callbackResponse.headers.location).toBe('/dashboard');

      const initialCookies = getSetCookies(callbackResponse.headers);
      const accessCookie = extractCookie(initialCookies, 'access_token');
      const refreshCookie = extractCookie(initialCookies, 'refresh_token');

      expect(accessCookie).toBeDefined();
      expect(accessCookie).toContain('HttpOnly');
      expect(accessCookie).toContain('Max-Age=900');
      expect(refreshCookie).toBeDefined();
      expect(refreshCookie).toContain('HttpOnly');
      expect(refreshCookie).toContain('SameSite=Lax');
      expect(refreshCookie).toContain('Max-Age=86400');

      const refreshCookieHeader = toCookieHeader([refreshCookie!]);

      // Advance 16 minutes: initial 15-minute access token is expired
      clock.advanceMinutes(16);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader([accessCookie!]))
        .expect(401);

      // Refresh succeeds before 24h
      const refreshResponse1 = await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookieHeader)
        .expect(200);

      const refreshedCookies1 = getSetCookies(refreshResponse1.headers);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(refreshedCookies1))
        .expect(200);

      // Advance to 23h55m from login (5 minutes left in absolute 24h window)
      clock.set(new Date('2026-04-02T11:55:00.000Z'));
      const refreshResponse2 = await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookieHeader)
        .expect(200);

      const refreshedCookies2 = getSetCookies(refreshResponse2.headers);
      const cappedAccessCookie = extractCookie(
        refreshedCookies2,
        'access_token',
      );
      expect(cappedAccessCookie).toBeDefined();
      expect(cappedAccessCookie).toContain('Max-Age=300');

      // Expired at 24h00m01s
      clock.set(new Date('2026-04-02T12:00:01.000Z'));
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(refreshedCookies2))
        .expect(401);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookieHeader)
        .expect(401);
    });

    it('accepts standard Google callback query params including iss and hd without 400 rejection', async () => {
      const { state, stateCookieHeader } = await startOAuthFlow(false);

      googleProvider.registerCode('workspace-code', {
        googleId: 'google-oauth-test-workspace-1',
        email: 'oauth-workspace@example.com',
        emailVerified: true,
        name: 'Workspace User',
      });

      const params = new URLSearchParams({
        code: 'workspace-code',
        state,
        iss: 'https://accounts.google.com',
        hd: 'example.com',
        scope: 'openid email profile',
        authuser: '0',
        prompt: 'none',
      });

      const callbackResponse = await request(ctx.app.getHttpServer())
        .get(`/api/auth/google/callback?${params.toString()}`)
        .set('Cookie', stateCookieHeader)
        .expect(302);

      expect(callbackResponse.headers.location).toBe('/dashboard');

      const accessCookie = extractCookie(
        getSetCookies(callbackResponse.headers),
        'access_token',
      );
      expect(accessCookie).toBeDefined();
    });
  });
});

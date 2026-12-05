import request from 'supertest';
import { CLOCK_PORT } from '../src/domain/ports/clock.port';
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

describe('Auth & Sessions (HTTP seam)', () => {
  let ctx: TestAppContext;
  let clock: FakeClock;

  beforeAll(async () => {
    clock = new FakeClock(new Date('2026-04-01T12:00:00.000Z'));
    ctx = await createTestApp((builder) =>
      builder.overrideProvider(CLOCK_PORT).useValue(clock),
    );
  });

  beforeEach(async () => {
    clock.set(new Date('2026-04-01T12:00:00.000Z'));
    await ctx.prisma.refreshSession.deleteMany();
    await ctx.prisma.user.deleteMany();
  });

  afterAll(async () => {
    if (ctx) {
      await ctx.close();
    }
  });

  describe('POST /api/auth/register & GET /api/auth/me', () => {
    it('registers a new User, sets an HttpOnly 15-minute access cookie, and authenticates GET /api/auth/me', async () => {
      const registerResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'Maria.Silva@Example.com',
          password: 'Strong1!Password',
        })
        .expect(201);

      expect(registerResponse.body).toMatchObject({
        user: {
          name: 'Maria Silva',
          email: 'maria.silva@example.com',
          temperatureUnit: 'CELSIUS',
          language: 'PT_BR',
          theme: 'DARK',
        },
      });
      expect(registerResponse.body.user.id).toEqual(expect.any(String));
      expect(registerResponse.body.user.passwordHash).toBeUndefined();

      const setCookies = getSetCookies(registerResponse.headers);
      const accessCookie = extractCookie(setCookies, 'access_token');
      const refreshCookie = extractCookie(setCookies, 'refresh_token');

      expect(accessCookie).toBeDefined();
      expect(accessCookie).toContain('HttpOnly');
      expect(accessCookie).toContain('SameSite=Lax');
      expect(accessCookie).toContain('Max-Age=900');
      expect(refreshCookie).toBeDefined();
      expect(refreshCookie).toContain('refresh_token=;');

      const meResponse = await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(setCookies))
        .expect(200);

      expect(meResponse.body).toMatchObject({
        user: {
          id: registerResponse.body.user.id,
          name: 'Maria Silva',
          email: 'maria.silva@example.com',
          temperatureUnit: 'CELSIUS',
          language: 'PT_BR',
          theme: 'DARK',
        },
      });

      // After 15 minutes + 1 second, the 15-minute access token is expired.
      clock.advanceMs(15 * 60 * 1000 + 1000);

      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(setCookies))
        .expect(401);
    });

    it('rejects duplicate email registration with 409 Conflict (case-insensitive)', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'maria@example.com',
          password: 'Strong1!Password',
        })
        .expect(201);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Outro Nome',
          email: 'MARIA@example.com',
          password: 'Another2@Password',
        })
        .expect(409);
    });

    it.each([
      ['too short', 'Ab1!xyz'],
      ['missing uppercase', 'lowercase1!'],
      ['missing number', 'NoNumber!Here'],
      ['missing special character', 'NoSpecial123'],
    ])(
      'rejects weak password (%s) with 400 Bad Request',
      async (_label, password) => {
        await request(ctx.app.getHttpServer())
          .post('/api/auth/register')
          .send({
            name: 'Maria Silva',
            email: 'maria@example.com',
            password,
          })
          .expect(400);
      },
    );

    it('rejects invalid email and non-whitelisted fields with 400 Bad Request', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'not-an-email',
          password: 'Strong1!Password',
        })
        .expect(400);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'maria@example.com',
          password: 'Strong1!Password',
          role: 'admin',
        })
        .expect(400);
    });

    it('rejects whitespace-only name with 400 Bad Request', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: '   ',
          email: 'maria@example.com',
          password: 'Strong1!Password',
        })
        .expect(400);
    });

    it('returns 401 Unauthorized on GET /api/auth/me when unauthenticated', async () => {
      await request(ctx.app.getHttpServer()).get('/api/auth/me').expect(401);
    });
  });

  describe('POST /api/auth/login', () => {
    beforeEach(async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'maria@example.com',
          password: 'Strong1!Password',
        })
        .expect(201);
    });

    it('issues only a 15-minute access cookie when rememberMe is false and expires after 15 minutes', async () => {
      const loginResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'MARIA@example.com',
          password: 'Strong1!Password',
          rememberMe: false,
        })
        .expect(200);

      expect(loginResponse.body).toMatchObject({
        user: {
          name: 'Maria Silva',
          email: 'maria@example.com',
        },
      });

      const setCookies = getSetCookies(loginResponse.headers);
      const accessCookie = extractCookie(setCookies, 'access_token');
      const refreshCookie = extractCookie(setCookies, 'refresh_token');

      expect(accessCookie).toBeDefined();
      expect(accessCookie).toContain('HttpOnly');
      expect(accessCookie).toContain('SameSite=Lax');
      expect(accessCookie).toContain('Max-Age=900');
      expect(refreshCookie).toBeDefined();
      expect(refreshCookie).toContain('refresh_token=;');

      const cookieHeader = toCookieHeader(setCookies);

      // Still valid at 14m59s
      clock.advanceMs(14 * 60 * 1000 + 59 * 1000);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', cookieHeader)
        .expect(200);

      // Expired at 15m01s
      clock.advanceMs(2000);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', cookieHeader)
        .expect(401);
    });

    it('issues a 15-minute access cookie and a 24-hour HttpOnly refresh cookie when rememberMe is true', async () => {
      const loginResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'maria@example.com',
          password: 'Strong1!Password',
          rememberMe: true,
        })
        .expect(200);

      const setCookies = getSetCookies(loginResponse.headers);
      const accessCookie = extractCookie(setCookies, 'access_token');
      const refreshCookie = extractCookie(setCookies, 'refresh_token');

      expect(accessCookie).toBeDefined();
      expect(accessCookie).toContain('HttpOnly');
      expect(accessCookie).toContain('Max-Age=900');
      expect(refreshCookie).toBeDefined();
      expect(refreshCookie).toContain('HttpOnly');
      expect(refreshCookie).toContain('SameSite=Lax');
      expect(refreshCookie).toContain('Max-Age=86400');
    });

    it('clears and revokes an existing refresh_token cookie when logging in again with rememberMe: false', async () => {
      const rememberLogin = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'maria@example.com',
          password: 'Strong1!Password',
          rememberMe: true,
        })
        .expect(200);

      const rememberCookies = getSetCookies(rememberLogin.headers);
      const oldRefreshCookie = extractCookie(rememberCookies, 'refresh_token');
      expect(oldRefreshCookie).toBeDefined();
      expect(oldRefreshCookie).toContain('Max-Age=86400');

      const oldCookieHeader = toCookieHeader(rememberCookies);

      const nonRememberLogin = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .set('Cookie', oldCookieHeader)
        .send({
          email: 'maria@example.com',
          password: 'Strong1!Password',
          rememberMe: false,
        })
        .expect(200);

      const newCookies = getSetCookies(nonRememberLogin.headers);
      const clearedRefreshCookie = extractCookie(newCookies, 'refresh_token');
      expect(clearedRefreshCookie).toBeDefined();
      expect(clearedRefreshCookie).toContain('refresh_token=;');

      // Advance past the 15-minute access token expiry
      clock.advanceMinutes(16);

      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(newCookies))
        .expect(401);

      // Even if the stale refresh cookie were replayed, its RefreshSession was revoked
      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', oldCookieHeader)
        .expect(401);
    });

    it('rejects wrong password and unknown email with 401 Unauthorized', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'maria@example.com',
          password: 'Wrong1!Password',
          rememberMe: false,
        })
        .expect(401);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'unknown@example.com',
          password: 'Strong1!Password',
          rememberMe: false,
        })
        .expect(401);
    });

    it('rejects invalid login payload with 400 Bad Request', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'not-an-email',
          password: '',
          rememberMe: 'yes',
        })
        .expect(400);
    });
  });

  describe('POST /api/auth/refresh (24h absolute window)', () => {
    beforeEach(async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'maria@example.com',
          password: 'Strong1!Password',
        })
        .expect(201);
    });

    it('renews access token before 24h, caps expiry at 24h absolute window, and rejects refresh after 24h', async () => {
      const loginResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'maria@example.com',
          password: 'Strong1!Password',
          rememberMe: true,
        })
        .expect(200);

      const initialCookies = getSetCookies(loginResponse.headers);
      const refreshCookieHeader = toCookieHeader(
        initialCookies.filter((c) => c.startsWith('refresh_token=')),
      );

      // Advance 16 minutes: initial 15-minute access token is expired.
      clock.advanceMinutes(16);
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(initialCookies))
        .expect(401);

      // Refresh succeeds and issues a new 15-minute access token.
      const refreshResponse1 = await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookieHeader)
        .expect(200);

      const refreshedCookies1 = getSetCookies(refreshResponse1.headers);
      const newAccessCookie1 = extractCookie(refreshedCookies1, 'access_token');
      expect(newAccessCookie1).toBeDefined();
      expect(newAccessCookie1).toContain('HttpOnly');
      expect(newAccessCookie1).toContain('Max-Age=900');

      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(refreshedCookies1))
        .expect(200);

      // Advance to 23h55m from login (5 minutes left in absolute 24h window).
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
      // Capped at remaining 5 minutes (300 seconds), NOT 900 seconds!
      expect(cappedAccessCookie).toContain('Max-Age=300');

      // Works at 23h59m59s
      clock.set(new Date('2026-04-02T11:59:59.000Z'));
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(refreshedCookies2))
        .expect(200);

      // Expired at 24h00m01s (never extended beyond absolute 24h window)
      clock.set(new Date('2026-04-02T12:00:01.000Z'));
      await request(ctx.app.getHttpServer())
        .get('/api/auth/me')
        .set('Cookie', toCookieHeader(refreshedCookies2))
        .expect(401);

      // Refresh after 24h fails with 401
      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', refreshCookieHeader)
        .expect(401);
    });

    it('rejects refresh when refresh_token cookie is missing or unknown', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .expect(401);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', 'refresh_token=nonexistent-token')
        .expect(401);
    });
  });

  describe('POST /api/auth/logout', () => {
    beforeEach(async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Maria Silva',
          email: 'maria@example.com',
          password: 'Strong1!Password',
        })
        .expect(201);
    });

    it('revokes the active RefreshSession and clears auth cookies so refresh fails afterwards', async () => {
      const loginResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email: 'maria@example.com',
          password: 'Strong1!Password',
          rememberMe: true,
        })
        .expect(200);

      const loginCookies = getSetCookies(loginResponse.headers);
      const allCookiesHeader = toCookieHeader(loginCookies);

      const logoutResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/logout')
        .set('Cookie', allCookiesHeader)
        .expect(200);

      expect(logoutResponse.body).toEqual({ ok: true });

      const clearedCookies = getSetCookies(logoutResponse.headers);
      const clearedAccess = extractCookie(clearedCookies, 'access_token');
      const clearedRefresh = extractCookie(clearedCookies, 'refresh_token');

      expect(clearedAccess).toBeDefined();
      expect(clearedAccess).toContain('access_token=;');
      expect(clearedRefresh).toBeDefined();
      expect(clearedRefresh).toContain('refresh_token=;');

      // Replaying the old refresh cookie must fail with 401 because the RefreshSession was revoked.
      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', allCookiesHeader)
        .expect(401);
    });

    it('succeeds idempotently even when called without cookies', async () => {
      const response = await request(ctx.app.getHttpServer())
        .post('/api/auth/logout')
        .expect(200);

      expect(response.body).toEqual({ ok: true });
    });
  });
});

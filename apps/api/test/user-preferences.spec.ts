import request from 'supertest';
import { createTestApp, TestAppContext } from './helpers/create-test-app';

const TEST_EMAIL_PREFIX = 'prefs-';
const TEST_EMAIL_DOMAIN = '@example.com';

function getSetCookies(
  headers: Record<string, string | string[] | undefined>,
): string[] {
  const raw = headers['set-cookie'];
  if (!raw) {
    return [];
  }
  return Array.isArray(raw) ? raw : [raw];
}

function toCookieHeader(setCookies: string[]): string {
  return setCookies.map((cookie) => cookie.split(';')[0]).join('; ');
}

describe('User Preferences (HTTP seam)', () => {
  let ctx: TestAppContext;

  async function cleanupTestUsers() {
    await ctx.prisma.user.deleteMany({
      where: {
        email: {
          startsWith: TEST_EMAIL_PREFIX,
          endsWith: TEST_EMAIL_DOMAIN,
        },
      },
    });
  }

  async function registerAndAuthenticate(suffix: string) {
    const email = `${TEST_EMAIL_PREFIX}${suffix}${TEST_EMAIL_DOMAIN}`;
    const response = await request(ctx.app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Preferences User',
        email,
        password: 'Strong1!Password',
      })
      .expect(201);

    const cookieHeader = toCookieHeader(getSetCookies(response.headers));
    return {
      user: response.body.user,
      cookieHeader,
    };
  }

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  beforeEach(async () => {
    await cleanupTestUsers();
  });

  afterAll(async () => {
    if (ctx) {
      await cleanupTestUsers();
      await ctx.close();
    }
  });

  it('defaults newly registered User preferences to CELSIUS, PT_BR, and DARK and persists full updates via PATCH /api/users/preferences', async () => {
    const { user, cookieHeader } = await registerAndAuthenticate('full-update');

    expect(user).toMatchObject({
      temperatureUnit: 'CELSIUS',
      language: 'PT_BR',
      theme: 'DARK',
    });

    const patchResponse = await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({
        temperatureUnit: 'FAHRENHEIT',
        language: 'EN',
        theme: 'LIGHT',
      })
      .expect(200);

    expect(patchResponse.body).toMatchObject({
      user: {
        id: user.id,
        temperatureUnit: 'FAHRENHEIT',
        language: 'EN',
        theme: 'LIGHT',
      },
    });

    const meResponse = await request(ctx.app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(meResponse.body).toMatchObject({
      user: {
        id: user.id,
        temperatureUnit: 'FAHRENHEIT',
        language: 'EN',
        theme: 'LIGHT',
      },
    });
  });

  it('supports partial updates without overwriting unspecified preferences', async () => {
    const { user, cookieHeader } = await registerAndAuthenticate('partial');

    const unitRes = await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ temperatureUnit: 'FAHRENHEIT' })
      .expect(200);

    expect(unitRes.body.user).toMatchObject({
      id: user.id,
      temperatureUnit: 'FAHRENHEIT',
      language: 'PT_BR',
      theme: 'DARK',
    });

    const langRes = await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ language: 'EN' })
      .expect(200);

    expect(langRes.body.user).toMatchObject({
      id: user.id,
      temperatureUnit: 'FAHRENHEIT',
      language: 'EN',
      theme: 'DARK',
    });

    const themeRes = await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ theme: 'LIGHT' })
      .expect(200);

    expect(themeRes.body.user).toMatchObject({
      id: user.id,
      temperatureUnit: 'FAHRENHEIT',
      language: 'EN',
      theme: 'LIGHT',
    });

    const emptyRes = await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({})
      .expect(200);

    expect(emptyRes.body.user).toMatchObject({
      id: user.id,
      temperatureUnit: 'FAHRENHEIT',
      language: 'EN',
      theme: 'LIGHT',
    });

    const meResponse = await request(ctx.app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(meResponse.body.user).toMatchObject({
      id: user.id,
      temperatureUnit: 'FAHRENHEIT',
      language: 'EN',
      theme: 'LIGHT',
    });
  });

  it('rejects unauthenticated PATCH /api/users/preferences with 401 Unauthorized', async () => {
    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .send({ theme: 'LIGHT' })
      .expect(401);
  });

  it('rejects invalid enum values with 400 Bad Request and preserves existing preferences', async () => {
    const { cookieHeader } = await registerAndAuthenticate('invalid-enums');

    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ temperatureUnit: 'KELVIN' })
      .expect(400);

    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ language: 'ES' })
      .expect(400);

    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ theme: 'SEPIA' })
      .expect(400);

    const meResponse = await request(ctx.app.getHttpServer())
      .get('/api/auth/me')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(meResponse.body.user).toMatchObject({
      temperatureUnit: 'CELSIUS',
      language: 'PT_BR',
      theme: 'DARK',
    });
  });

  it('rejects unknown fields with 400 Bad Request', async () => {
    const { cookieHeader } = await registerAndAuthenticate('unknown-fields');

    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({
        temperatureUnit: 'FAHRENHEIT',
        role: 'ADMIN',
      })
      .expect(400);

    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ unknownPreference: 'foo' })
      .expect(400);
  });
});

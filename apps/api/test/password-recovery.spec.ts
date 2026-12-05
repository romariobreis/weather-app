import request from 'supertest';
import { CLOCK_PORT } from '../src/domain/ports/clock.port';
import { EMAIL_SENDER_PORT } from '../src/domain/ports/email-sender.port';
import { createTestApp, TestAppContext } from './helpers/create-test-app';
import { FakeClock } from './helpers/fake-clock';
import { FakeEmailSender } from './helpers/fake-email-sender';

const TEST_EMAIL_PREFIX = 'reset-t5-';
const TEST_EMAIL_SUFFIX = '@example.com';

function testEmail(name: string): string {
  return `${TEST_EMAIL_PREFIX}${name}${TEST_EMAIL_SUFFIX}`;
}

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

describe('Password Recovery (HTTP seam)', () => {
  let ctx: TestAppContext;
  let clock: FakeClock;
  let emailSender: FakeEmailSender;

  beforeAll(async () => {
    clock = new FakeClock(new Date('2026-04-02T12:00:00.000Z'));
    emailSender = new FakeEmailSender();
    ctx = await createTestApp((builder) =>
      builder
        .overrideProvider(CLOCK_PORT)
        .useValue(clock)
        .overrideProvider(EMAIL_SENDER_PORT)
        .useValue(emailSender),
    );
  });

  beforeEach(async () => {
    clock.set(new Date('2026-04-02T12:00:00.000Z'));
    emailSender.clear();
    await ctx.prisma.user.deleteMany({
      where: {
        email: {
          startsWith: TEST_EMAIL_PREFIX,
          endsWith: TEST_EMAIL_SUFFIX,
        },
      },
    });
  });

  afterAll(async () => {
    if (ctx) {
      await ctx.prisma.user.deleteMany({
        where: {
          email: {
            startsWith: TEST_EMAIL_PREFIX,
            endsWith: TEST_EMAIL_SUFFIX,
          },
        },
      });
      await ctx.close();
    }
  });

  describe('POST /api/auth/forgot-password', () => {
    it('returns a generic 200 OK without sending an email when the email is unknown', async () => {
      const response = await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email: testEmail('unknown') })
        .expect(200);

      expect(response.body).toEqual({
        message: expect.any(String),
      });
      expect(emailSender.sentPasswordResetEmails).toHaveLength(0);
    });

    it('rejects invalid email format and unknown fields with 400 Bad Request', async () => {
      await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email: 'not-an-email' })
        .expect(400);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email: testEmail('extra'), extraField: true })
        .expect(400);
    });
  });

  describe('POST /api/auth/reset-password', () => {
    it('completes the full reset flow: captures reset email, updates password, invalidates old password, and allows login with the new password', async () => {
      const email = testEmail('full-flow');

      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Ana Costa',
          email,
          password: 'OldPassword1!',
        })
        .expect(201);

      const forgotResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email: email.toUpperCase() })
        .expect(200);

      expect(forgotResponse.body).toEqual({
        message: expect.any(String),
      });
      expect(emailSender.sentPasswordResetEmails).toHaveLength(1);
      expect(emailSender.lastResetEmail).toMatchObject({
        to: email,
        recipientName: 'Ana Costa',
        expiresAt: new Date('2026-04-02T13:00:00.000Z'),
      });
      expect(emailSender.lastResetEmail?.resetUrl).toContain(
        '/reset-password?token=',
      );

      const rawToken = emailSender.extractTokenFromLastEmail();

      const resetResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: rawToken,
          password: 'NewStrong2@Password',
        })
        .expect(200);

      expect(resetResponse.body).toEqual({
        message: expect.any(String),
      });

      // Old password must no longer work.
      await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email,
          password: 'OldPassword1!',
          rememberMe: false,
        })
        .expect(401);

      // New password must work.
      const loginResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email,
          password: 'NewStrong2@Password',
          rememberMe: false,
        })
        .expect(200);

      expect(loginResponse.body.user.email).toBe(email);
    });

    it('allows a Google-only User (without a password) to set a password and log in with email/password', async () => {
      const email = testEmail('google-only');

      await ctx.prisma.user.create({
        data: {
          name: 'Google User',
          email,
          passwordHash: null,
          googleId: 'google-sub-reset-t5-1',
        },
      });

      await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email })
        .expect(200);

      expect(emailSender.sentPasswordResetEmails).toHaveLength(1);
      const rawToken = emailSender.extractTokenFromLastEmail();

      await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: rawToken,
          password: 'GoogleSet1!Password',
        })
        .expect(200);

      const loginResponse = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email,
          password: 'GoogleSet1!Password',
          rememberMe: false,
        })
        .expect(200);

      expect(loginResponse.body.user.email).toBe(email);
    });

    it.each([
      ['too short', 'Ab1!xyz'],
      ['missing uppercase', 'lowercase1!'],
      ['missing number', 'NoNumber!Here'],
      ['missing special character', 'NoSpecial123'],
    ])(
      'rejects weak password (%s) with 400 Bad Request without consuming the reset token',
      async (_label, weakPassword) => {
        const email = testEmail('weak-password');

        await request(ctx.app.getHttpServer())
          .post('/api/auth/register')
          .send({
            name: 'Weak Test',
            email,
            password: 'OldPassword1!',
          })
          .expect(201);

        await request(ctx.app.getHttpServer())
          .post('/api/auth/forgot-password')
          .send({ email })
          .expect(200);

        const rawToken = emailSender.extractTokenFromLastEmail();

        await request(ctx.app.getHttpServer())
          .post('/api/auth/reset-password')
          .send({
            token: rawToken,
            password: weakPassword,
          })
          .expect(400);

        // Token must still be usable with a strong password.
        await request(ctx.app.getHttpServer())
          .post('/api/auth/reset-password')
          .send({
            token: rawToken,
            password: 'ValidStrong1!Password',
          })
          .expect(200);
      },
    );

    it('enforces single-use tokens by rejecting a second reset attempt with the same token', async () => {
      const email = testEmail('single-use');

      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Single Use',
          email,
          password: 'OldPassword1!',
        })
        .expect(201);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email })
        .expect(200);

      const rawToken = emailSender.extractTokenFromLastEmail();

      await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: rawToken,
          password: 'FirstReset1!Password',
        })
        .expect(200);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: rawToken,
          password: 'SecondReset2!Password',
        })
        .expect(400);
    });

    it('rejects expired (after 1 hour) and unknown reset tokens with 400 Bad Request', async () => {
      const email = testEmail('expired-token');

      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Expired Test',
          email,
          password: 'OldPassword1!',
        })
        .expect(201);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email })
        .expect(200);

      const rawToken = emailSender.extractTokenFromLastEmail();

      // Advance clock past the 1-hour expiry window.
      clock.advanceMs(60 * 60 * 1000 + 1000);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: rawToken,
          password: 'NewStrong1!Password',
        })
        .expect(400);

      // Unknown token is also rejected.
      await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: 'non-existent-reset-token',
          password: 'NewStrong1!Password',
        })
        .expect(400);
    });

    it('revokes all active RefreshSessions for the User upon password reset', async () => {
      const email = testEmail('revoke-sessions');

      await request(ctx.app.getHttpServer())
        .post('/api/auth/register')
        .send({
          name: 'Session Revoke',
          email,
          password: 'OldPassword1!',
        })
        .expect(201);

      // Create two active 24h refresh sessions on different devices.
      const login1 = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email,
          password: 'OldPassword1!',
          rememberMe: true,
        })
        .expect(200);

      const login2 = await request(ctx.app.getHttpServer())
        .post('/api/auth/login')
        .send({
          email,
          password: 'OldPassword1!',
          rememberMe: true,
        })
        .expect(200);

      const cookies1 = toCookieHeader(getSetCookies(login1.headers));
      const cookies2 = toCookieHeader(getSetCookies(login2.headers));

      // Verify refresh works before reset.
      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', cookies1)
        .expect(200);

      // Perform password reset.
      await request(ctx.app.getHttpServer())
        .post('/api/auth/forgot-password')
        .send({ email })
        .expect(200);

      const rawToken = emailSender.extractTokenFromLastEmail();

      await request(ctx.app.getHttpServer())
        .post('/api/auth/reset-password')
        .send({
          token: rawToken,
          password: 'ResetStrong1!Password',
        })
        .expect(200);

      // Both active refresh sessions must now be revoked.
      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', cookies1)
        .expect(401);

      await request(ctx.app.getHttpServer())
        .post('/api/auth/refresh')
        .set('Cookie', cookies2)
        .expect(401);
    });
  });
});

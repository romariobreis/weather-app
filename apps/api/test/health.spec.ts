import request from 'supertest';
import { createTestApp, TestAppContext } from './helpers/create-test-app';

describe('Health endpoint (HTTP seam)', () => {
  let ctx: TestAppContext;

  beforeAll(async () => {
    ctx = await createTestApp();
  });

  afterAll(async () => {
    await ctx.close();
  });

  it('GET /api/health returns 200 OK with database connectivity verified', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/api/health')
      .expect(200);

    expect(response.body).toMatchObject({
      status: 'ok',
      database: 'up',
    });
    expect(typeof response.body.timestamp).toBe('string');
    expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false);
  });

  it('rejects non-whitelisted query parameters with 400 Bad Request via global ValidationPipe', async () => {
    const response = await request(ctx.app.getHttpServer())
      .get('/api/health?unexpected=1')
      .expect(400);

    expect(response.body).toMatchObject({
      statusCode: 400,
      error: 'Bad Request',
    });
    expect(Array.isArray(response.body.message)).toBe(true);
    expect(response.body.message).toContain(
      'property unexpected should not exist',
    );
  });
});

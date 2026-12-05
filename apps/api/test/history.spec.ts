import request from 'supertest';
import { CLOCK_PORT } from '../src/domain/ports/clock.port';
import { WEATHER_PROVIDER_PORT } from '../src/domain/ports/weather-provider.port';
import { createTestApp, TestAppContext } from './helpers/create-test-app';
import { FakeClock } from './helpers/fake-clock';
import { FakeWeatherProvider } from './helpers/fake-weather-provider';

const TEST_EMAIL_PREFIX = 'hist-';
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

describe('Search History (HTTP seam)', () => {
  let ctx: TestAppContext;
  let fakeClock: FakeClock;
  let fakeWeatherProvider: FakeWeatherProvider;

  async function cleanupTestData() {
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
        name: 'History User',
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
    fakeClock = new FakeClock(new Date('2026-04-05T12:00:00.000Z'));
    fakeWeatherProvider = new FakeWeatherProvider();

    ctx = await createTestApp((builder) =>
      builder
        .overrideProvider(CLOCK_PORT)
        .useValue(fakeClock)
        .overrideProvider(WEATHER_PROVIDER_PORT)
        .useValue(fakeWeatherProvider),
    );
  });

  beforeEach(async () => {
    fakeClock.set(new Date('2026-04-05T12:00:00.000Z'));
    fakeWeatherProvider.reset();
    await cleanupTestData();
  });

  afterAll(async () => {
    if (ctx) {
      await cleanupTestData();
      await ctx.close();
    }
  });

  it('rejects unauthenticated requests to /api/history endpoints with 401', async () => {
    await request(ctx.app.getHttpServer()).get('/api/history').expect(401);
    await request(ctx.app.getHttpServer())
      .delete('/api/history/some-id')
      .expect(401);
    await request(ctx.app.getHttpServer()).delete('/api/history').expect(401);
  });

  it('records a SearchEntry on GET /api/weather with source=search, and ignores source=geolocation and source=favorite', async () => {
    const { cookieHeader } = await registerAndAuthenticate('record-sources');

    // Empty initially
    const initialRes = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', cookieHeader)
      .expect(200);
    expect(initialRes.body).toEqual({ entries: [] });

    // source=search -> recorded
    const searchWeatherRes = await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-23.5505&lon=-46.6333&source=search&name=S%C3%A3o%20Paulo&state=S%C3%A3o%20Paulo&country=BR',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    // source=geolocation -> NOT recorded
    fakeClock.advanceMinutes(1);
    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-25.4284&lon=-49.2733&source=geolocation&name=Curitiba&state=Paran%C3%A1&country=BR',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    // source=favorite -> NOT recorded
    fakeClock.advanceMinutes(1);
    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-22.9068&lon=-43.1729&source=favorite&name=Rio%20de%20Janeiro&state=Rio%20de%20Janeiro&country=BR',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    const historyRes = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(historyRes.body.entries).toHaveLength(1);
    expect(historyRes.body.entries[0]).toMatchObject({
      searchedAt: '2026-04-05T12:00:00.000Z',
      location: {
        id: searchWeatherRes.body.location.id,
        latKey: -23.55,
        lonKey: -46.63,
        name: 'São Paulo',
        state: 'São Paulo',
        country: 'BR',
      },
    });
    expect(typeof historyRes.body.entries[0].id).toBe('string');
  });

  it('deduplicates re-searched Locations by updating searchedAt and moving them to the top', async () => {
    const { cookieHeader } = await registerAndAuthenticate('dedup');

    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=51.5074&lon=-0.1278&source=search&name=London&state=England&country=GB',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    fakeClock.advanceMinutes(2);
    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=35.6762&lon=139.6503&source=search&name=Tokyo&country=JP',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    // Re-search London (same 2-decimal bucket 51.51, -0.13) 3 minutes later
    fakeClock.advanceMinutes(3);
    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=51.509&lon=-0.126&source=search&name=London&state=England&country=GB',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    const historyRes = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(historyRes.body.entries).toHaveLength(2);
    expect(historyRes.body.entries[0]).toMatchObject({
      searchedAt: '2026-04-05T12:05:00.000Z',
      location: { name: 'London', country: 'GB' },
    });
    expect(historyRes.body.entries[1]).toMatchObject({
      searchedAt: '2026-04-05T12:02:00.000Z',
      location: { name: 'Tokyo', country: 'JP' },
    });
  });

  it('caps GET /api/history at the 10 most recent SearchEntry records ordered by searchedAt DESC', async () => {
    const { cookieHeader } = await registerAndAuthenticate('top10');

    for (let i = 1; i <= 12; i += 1) {
      fakeClock.advanceMinutes(1);
      const lat = (10 + i).toFixed(2);
      const lon = (20 + i).toFixed(2);
      await request(ctx.app.getHttpServer())
        .get(
          `/api/weather?lat=${lat}&lon=${lon}&source=search&name=City${i}&country=BR`,
        )
        .set('Cookie', cookieHeader)
        .expect(200);
    }

    const historyRes = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(historyRes.body.entries).toHaveLength(10);
    const names = historyRes.body.entries.map(
      (entry: { location: { name: string } }) => entry.location.name,
    );
    expect(names).toEqual([
      'City12',
      'City11',
      'City10',
      'City9',
      'City8',
      'City7',
      'City6',
      'City5',
      'City4',
      'City3',
    ]);
  });

  it('deletes a single SearchEntry owned by the User and rejects deleting another user entry with 404', async () => {
    const alice = await registerAndAuthenticate('delete-alice');
    const bob = await registerAndAuthenticate('delete-bob');

    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=48.8566&lon=2.3522&source=search&name=Paris&country=FR',
      )
      .set('Cookie', alice.cookieHeader)
      .expect(200);

    fakeClock.advanceMinutes(1);
    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=40.4168&lon=-3.7038&source=search&name=Madrid&country=ES',
      )
      .set('Cookie', alice.cookieHeader)
      .expect(200);

    const aliceHistory = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', alice.cookieHeader)
      .expect(200);

    const madridEntryId = aliceHistory.body.entries[0].id as string;

    // Bob cannot delete Alice's entry
    await request(ctx.app.getHttpServer())
      .delete(`/api/history/${madridEntryId}`)
      .set('Cookie', bob.cookieHeader)
      .expect(404);

    // Nonexistent entry returns 404
    await request(ctx.app.getHttpServer())
      .delete('/api/history/nonexistent-entry-id')
      .set('Cookie', alice.cookieHeader)
      .expect(404);

    // Alice deletes her Madrid entry
    const deleteRes = await request(ctx.app.getHttpServer())
      .delete(`/api/history/${madridEntryId}`)
      .set('Cookie', alice.cookieHeader)
      .expect(200);
    expect(deleteRes.body).toEqual({ deleted: true });

    const remaining = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', alice.cookieHeader)
      .expect(200);
    expect(remaining.body.entries).toHaveLength(1);
    expect(remaining.body.entries[0].location.name).toBe('Paris');
  });

  it('clears only the authenticated User history on DELETE /api/history', async () => {
    const alice = await registerAndAuthenticate('clear-alice');
    const bob = await registerAndAuthenticate('clear-bob');

    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=41.9028&lon=12.4964&source=search&name=Rome&country=IT',
      )
      .set('Cookie', alice.cookieHeader)
      .expect(200);

    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=52.5200&lon=13.4050&source=search&name=Berlin&country=DE',
      )
      .set('Cookie', alice.cookieHeader)
      .expect(200);

    await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=38.7223&lon=-9.1393&source=search&name=Lisbon&country=PT',
      )
      .set('Cookie', bob.cookieHeader)
      .expect(200);

    const clearRes = await request(ctx.app.getHttpServer())
      .delete('/api/history')
      .set('Cookie', alice.cookieHeader)
      .expect(200);
    expect(clearRes.body).toEqual({ cleared: true });

    const aliceHistory = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', alice.cookieHeader)
      .expect(200);
    expect(aliceHistory.body.entries).toEqual([]);

    const bobHistory = await request(ctx.app.getHttpServer())
      .get('/api/history')
      .set('Cookie', bob.cookieHeader)
      .expect(200);
    expect(bobHistory.body.entries).toHaveLength(1);
    expect(bobHistory.body.entries[0].location.name).toBe('Lisbon');
  });
});

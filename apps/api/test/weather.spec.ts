import request from 'supertest';
import { CLOCK_PORT } from '../src/domain/ports/clock.port';
import { WEATHER_PROVIDER_PORT } from '../src/domain/ports/weather-provider.port';
import { createTestApp, TestAppContext } from './helpers/create-test-app';
import { FakeClock } from './helpers/fake-clock';
import { FakeWeatherProvider } from './helpers/fake-weather-provider';

const TEST_EMAIL_PREFIX = 'weather-';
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

describe('Weather Lookup & Geocoding (HTTP seam)', () => {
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
    await ctx.prisma.location.deleteMany({});
  }

  async function registerAndAuthenticate(suffix: string) {
    const email = `${TEST_EMAIL_PREFIX}${suffix}${TEST_EMAIL_DOMAIN}`;
    const response = await request(ctx.app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Weather User',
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
    fakeClock = new FakeClock(new Date('2026-04-01T12:00:00.000Z'));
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
    fakeClock.set(new Date('2026-04-01T12:00:00.000Z'));
    fakeWeatherProvider.reset();
    await cleanupTestData();
  });

  afterAll(async () => {
    if (ctx) {
      await cleanupTestData();
      await ctx.close();
    }
  });

  it('rejects unauthenticated requests to /api/weather/search and /api/weather with 401', async () => {
    await request(ctx.app.getHttpServer())
      .get('/api/weather/search?q=London')
      .expect(401);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-23.55&lon=-46.63&source=search')
      .expect(401);
  });

  it('validates /api/weather/search query and returns disambiguated geocoding Location suggestions', async () => {
    const { cookieHeader } = await registerAndAuthenticate('search');

    await request(ctx.app.getHttpServer())
      .get('/api/weather/search')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather/search?q=   ')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather/search?q=London&unknown=1')
      .set('Cookie', cookieHeader)
      .expect(400);

    fakeWeatherProvider.setSearchResults('London', [
      {
        name: 'London',
        state: 'England',
        country: 'GB',
        lat: 51.5073219,
        lon: -0.1276474,
      },
      {
        name: 'London',
        state: 'Ontario',
        country: 'CA',
        lat: 42.9832406,
        lon: -81.243372,
      },
    ]);

    const res = await request(ctx.app.getHttpServer())
      .get('/api/weather/search?q=London')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(res.body).toEqual({
      locations: [
        {
          name: 'London',
          state: 'England',
          country: 'GB',
          lat: 51.5073219,
          lon: -0.1276474,
          latKey: 51.51,
          lonKey: -0.13,
        },
        {
          name: 'London',
          state: 'Ontario',
          country: 'CA',
          lat: 42.9832406,
          lon: -81.243372,
          latKey: 42.98,
          lonKey: -81.24,
        },
      ],
    });
    expect(fakeWeatherProvider.searchCalls).toEqual(['London']);
  });

  it('rejects invalid coordinates, invalid source, or unknown query params on GET /api/weather with 400', async () => {
    const { cookieHeader } = await registerAndAuthenticate('invalid-coords');

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=91&lon=0&source=search')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-90.1&lon=0&source=search')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=0&lon=181&source=search')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=0&lon=-180.5&source=search')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=abc&lon=0&source=search')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=0&lon=0&source=invalid')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=0&lon=0')
      .set('Cookie', cookieHeader)
      .expect(400);

    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=0&lon=0&source=search&extra=nope')
      .set('Cookie', cookieHeader)
      .expect(400);
  });

  it('upserts Location by 2-decimal rounded coordinates and returns CurrentWeather and 5-day Forecast', async () => {
    const { cookieHeader } = await registerAndAuthenticate('lookup-round');

    const firstRes = await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-23.5505&lon=-46.6333&source=search&name=S%C3%A3o%20Paulo&state=S%C3%A3o%20Paulo&country=BR',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(firstRes.body).toMatchObject({
      location: {
        latKey: -23.55,
        lonKey: -46.63,
        lat: -23.5505,
        lon: -46.6333,
        name: 'São Paulo',
        state: 'São Paulo',
        country: 'BR',
      },
      currentWeather: {
        conditionDescription: 'algumas nuvens',
        humidity: 65,
      },
      forecast: {
        intervals: expect.arrayContaining([
          expect.objectContaining({
            conditionDescription: 'céu limpo',
          }),
        ]),
      },
    });
    expect(typeof firstRes.body.location.id).toBe('string');

    // Nearby coordinates in the same 2-decimal bucket (-23.55, -46.63) resolve to the same Location identity
    const secondRes = await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-23.554&lon=-46.631&source=geolocation')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(secondRes.body.location.id).toBe(firstRes.body.location.id);
    expect(secondRes.body.location.latKey).toBe(-23.55);
    expect(secondRes.body.location.lonKey).toBe(-46.63);
    expect(secondRes.body.location.name).toBe('São Paulo');
  });

  it('does not allow a second user to overwrite an existing shared Location name with spoofed query params', async () => {
    const userA = await registerAndAuthenticate('spoof-a');
    const userB = await registerAndAuthenticate('spoof-b');

    const firstRes = await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-23.5505&lon=-46.6333&source=search&name=S%C3%A3o%20Paulo&state=S%C3%A3o%20Paulo&country=BR',
      )
      .set('Cookie', userA.cookieHeader)
      .expect(200);

    const spoofRes = await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-23.5505&lon=-46.6333&source=search&name=Spoofed%20City&state=Fake%20State&country=XX',
      )
      .set('Cookie', userB.cookieHeader)
      .expect(200);

    expect(spoofRes.body.location.id).toBe(firstRes.body.location.id);
    expect(spoofRes.body.location.name).toBe('São Paulo');
    expect(spoofRes.body.location.state).toBe('São Paulo');
    expect(spoofRes.body.location.country).toBe('BR');

    const persisted = await ctx.prisma.location.findUnique({
      where: { id: firstRes.body.location.id },
    });
    expect(persisted?.name).toBe('São Paulo');
    expect(persisted?.state).toBe('São Paulo');
    expect(persisted?.country).toBe('BR');
  });

  it('resolves Location via reverse geocoding when name and country are omitted (geolocation)', async () => {
    const { cookieHeader } = await registerAndAuthenticate('reverse-geo');

    fakeWeatherProvider.setReverseGeocodeResult({
      name: 'Curitiba',
      state: 'Paraná',
      country: 'BR',
      lat: -25.4284,
      lon: -49.2733,
    });

    const res = await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-25.4284&lon=-49.2733&source=geolocation')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(res.body.location).toMatchObject({
      latKey: -25.43,
      lonKey: -49.27,
      name: 'Curitiba',
      state: 'Paraná',
      country: 'BR',
    });
    expect(fakeWeatherProvider.reverseGeocodeCalls).toEqual([
      { lat: -25.4284, lon: -49.2733 },
    ]);
  });

  it('caches CurrentWeather for 10 minutes and Forecast for 30 minutes per rounded coordinates and language', async () => {
    const email = `${TEST_EMAIL_PREFIX}cache-ttl${TEST_EMAIL_DOMAIN}`;
    await request(ctx.app.getHttpServer())
      .post('/api/auth/register')
      .send({
        name: 'Cache User',
        email,
        password: 'Strong1!Password',
      })
      .expect(201);

    const loginRes = await request(ctx.app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email,
        password: 'Strong1!Password',
        rememberMe: true,
      })
      .expect(200);

    let cookieHeader = toCookieHeader(getSetCookies(loginRes.headers));

    // Initial fetch at t = 0
    const first = await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=-22.9068&lon=-43.1729&source=search&name=Rio%20de%20Janeiro&state=Rio%20de%20Janeiro&country=BR',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(fakeWeatherProvider.currentWeatherCalls).toHaveLength(1);
    expect(fakeWeatherProvider.forecastCalls).toHaveLength(1);

    // At t = 9 minutes: both CurrentWeather and Forecast are served from cache
    fakeClock.advanceMinutes(9);
    const cached = await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-22.909&lon=-43.171&source=favorite')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(fakeWeatherProvider.currentWeatherCalls).toHaveLength(1);
    expect(fakeWeatherProvider.forecastCalls).toHaveLength(1);
    expect(cached.body.currentWeather.temperatureC).toBe(
      first.body.currentWeather.temperatureC,
    );
    expect(cached.body.forecast.intervals[0].temperatureC).toBe(
      first.body.forecast.intervals[0].temperatureC,
    );

    // At t = 10 minutes + 1s: CurrentWeather refreshes, Forecast still cached
    fakeClock.advanceMs(61 * 1000);
    const afterTenMin = await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-22.9068&lon=-43.1729&source=favorite')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(fakeWeatherProvider.currentWeatherCalls).toHaveLength(2);
    expect(fakeWeatherProvider.forecastCalls).toHaveLength(1);
    expect(afterTenMin.body.currentWeather.temperatureC).not.toBe(
      first.body.currentWeather.temperatureC,
    );
    expect(afterTenMin.body.forecast.intervals[0].temperatureC).toBe(
      first.body.forecast.intervals[0].temperatureC,
    );

    // At t = 30 minutes + 1s: refresh expired 15m access token, then verify Forecast refreshes
    fakeClock.advanceMinutes(20);
    const refreshRes = await request(ctx.app.getHttpServer())
      .post('/api/auth/refresh')
      .set('Cookie', cookieHeader)
      .expect(200);
    cookieHeader = toCookieHeader(getSetCookies(refreshRes.headers));

    const afterThirtyMin = await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=-22.9068&lon=-43.1729&source=favorite')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(fakeWeatherProvider.currentWeatherCalls).toHaveLength(3);
    expect(fakeWeatherProvider.forecastCalls).toHaveLength(2);
    expect(afterThirtyMin.body.forecast.intervals[0].temperatureC).not.toBe(
      first.body.forecast.intervals[0].temperatureC,
    );
  });

  it('forwards User language (pt_br vs en) to WeatherProvider and caches separately per language', async () => {
    const { cookieHeader } = await registerAndAuthenticate('lang-forward');

    // Default user language is PT_BR -> forwards 'pt_br'
    const ptRes = await request(ctx.app.getHttpServer())
      .get(
        '/api/weather?lat=38.7223&lon=-9.1393&source=search&name=Lisbon&country=PT',
      )
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(ptRes.body.currentWeather.conditionDescription).toBe(
      'algumas nuvens',
    );
    expect(ptRes.body.forecast.intervals[0].conditionDescription).toBe(
      'céu limpo',
    );
    expect(fakeWeatherProvider.currentWeatherCalls[0].lang).toBe('pt_br');
    expect(fakeWeatherProvider.forecastCalls[0].lang).toBe('pt_br');

    // Switch user preference to EN
    await request(ctx.app.getHttpServer())
      .patch('/api/users/preferences')
      .set('Cookie', cookieHeader)
      .send({ language: 'EN' })
      .expect(200);

    // Fetching same location now forwards 'en' and uses separate cache entry
    const enRes = await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=38.7223&lon=-9.1393&source=favorite')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(enRes.body.currentWeather.conditionDescription).toBe('few clouds');
    expect(enRes.body.forecast.intervals[0].conditionDescription).toBe(
      'clear sky',
    );
    expect(fakeWeatherProvider.currentWeatherCalls).toHaveLength(2);
    expect(fakeWeatherProvider.currentWeatherCalls[1].lang).toBe('en');
    expect(fakeWeatherProvider.forecastCalls).toHaveLength(2);
    expect(fakeWeatherProvider.forecastCalls[1].lang).toBe('en');

    // Repeating in EN hits the 'en' cache without calling provider again
    await request(ctx.app.getHttpServer())
      .get('/api/weather?lat=38.7223&lon=-9.1393&source=favorite')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(fakeWeatherProvider.currentWeatherCalls).toHaveLength(2);
    expect(fakeWeatherProvider.forecastCalls).toHaveLength(2);
  });
});

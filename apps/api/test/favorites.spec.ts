import request from 'supertest';
import { CLOCK_PORT } from '../src/domain/ports/clock.port';
import { WEATHER_PROVIDER_PORT } from '../src/domain/ports/weather-provider.port';
import { createTestApp, TestAppContext } from './helpers/create-test-app';
import { FakeClock } from './helpers/fake-clock';
import { FakeWeatherProvider } from './helpers/fake-weather-provider';

const TEST_EMAIL_PREFIX = 'fav-';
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

describe('Favorite Locations (HTTP seam)', () => {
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
        name: `Fav User ${suffix}`,
        email,
        password: 'Strong1!Password',
      })
      .expect(201);

    const cookieHeader = toCookieHeader(getSetCookies(response.headers));
    return {
      user: response.body.user as { id: string; email: string },
      cookieHeader,
    };
  }

  async function createLocation(index: number) {
    const lat = Number((11 + index * 0.1).toFixed(2));
    const lon = Number((22 + index * 0.1).toFixed(2));
    return ctx.prisma.location.upsert({
      where: {
        latKey_lonKey: {
          latKey: lat,
          lonKey: lon,
        },
      },
      create: {
        latKey: lat,
        lonKey: lon,
        lat,
        lon,
        name: `FavCity ${index}`,
        state: `State ${index}`,
        country: 'BR',
      },
      update: {
        name: `FavCity ${index}`,
        state: `State ${index}`,
        country: 'BR',
      },
    });
  }

  beforeAll(async () => {
    fakeClock = new FakeClock(new Date('2026-04-04T12:00:00.000Z'));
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
    fakeClock.set(new Date('2026-04-04T12:00:00.000Z'));
    fakeWeatherProvider.reset();
    await cleanupTestData();
  });

  afterAll(async () => {
    if (ctx) {
      await cleanupTestData();
      await ctx.close();
    }
  });

  it('rejects unauthenticated requests to /api/favorites endpoints with 401', async () => {
    await request(ctx.app.getHttpServer()).get('/api/favorites').expect(401);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .send({ locationId: 'loc-1' })
      .expect(401);

    await request(ctx.app.getHttpServer())
      .delete('/api/favorites/loc-1')
      .expect(401);

    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .send({ orderedIds: [] })
      .expect(401);
  });

  it('pins a Location and lists FavoriteLocation entries ordered by position ASC', async () => {
    const { cookieHeader } = await registerAndAuthenticate('pin-list');
    const loc1 = await createLocation(1);
    const loc2 = await createLocation(2);

    const emptyRes = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', cookieHeader)
      .expect(200);
    expect(emptyRes.body).toEqual({ favorites: [] });

    const firstPin = await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc1.id })
      .expect(201);

    expect(firstPin.body.favorite).toMatchObject({
      locationId: loc1.id,
      position: 0,
      location: {
        id: loc1.id,
        name: 'FavCity 1',
        state: 'State 1',
        country: 'BR',
      },
    });

    const secondPin = await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc2.id })
      .expect(201);

    expect(secondPin.body.favorite.position).toBe(1);

    const listRes = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(listRes.body.favorites).toHaveLength(2);
    expect(listRes.body.favorites[0]).toMatchObject({
      id: firstPin.body.favorite.id,
      locationId: loc1.id,
      position: 0,
    });
    expect(listRes.body.favorites[1]).toMatchObject({
      id: secondPin.body.favorite.id,
      locationId: loc2.id,
      position: 1,
    });
  });

  it('rejects invalid payloads with 400 and non-existent target Location with 404', async () => {
    const { cookieHeader } = await registerAndAuthenticate('validation');

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({})
      .expect(400);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: '   ' })
      .expect(400);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: 'loc-1', extra: 'nope' })
      .expect(400);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: 'non-existent-location-id' })
      .expect(404);

    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', cookieHeader)
      .send({ orderedIds: 'not-an-array' })
      .expect(400);

    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', cookieHeader)
      .send({ orderedIds: [''], extra: true })
      .expect(400);
  });

  it('prevents duplicate FavoriteLocation entries for the same User with 409', async () => {
    const { cookieHeader } = await registerAndAuthenticate('duplicate');
    const loc = await createLocation(3);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc.id })
      .expect(201);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc.id })
      .expect(409);

    const listRes = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', cookieHeader)
      .expect(200);
    expect(listRes.body.favorites).toHaveLength(1);
  });

  it('enforces the maximum limit of 20 FavoriteLocation entries per User', async () => {
    const { cookieHeader } = await registerAndAuthenticate('limit-20');

    const locations = [];
    for (let i = 1; i <= 21; i++) {
      locations.push(await createLocation(100 + i));
    }

    for (let i = 0; i < 20; i++) {
      const res = await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', cookieHeader)
        .send({ locationId: locations[i].id })
        .expect(201);
      expect(res.body.favorite.position).toBe(i);
    }

    const limitRes = await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: locations[20].id })
      .expect(400);

    expect(limitRes.body).toMatchObject({
      code: 'FAVORITE_LIMIT_REACHED',
      message: expect.stringContaining('20'),
    });

    // Unpinning one frees a slot at position 19
    await request(ctx.app.getHttpServer())
      .delete(`/api/favorites/${locations[5].id}`)
      .set('Cookie', cookieHeader)
      .expect(204);

    const addedAfterDelete = await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: locations[20].id })
      .expect(201);

    expect(addedAfterDelete.body.favorite.position).toBe(19);
  });

  it('unpins a FavoriteLocation and compacts remaining positions to 0..n-1', async () => {
    const { cookieHeader } = await registerAndAuthenticate('unpin-compact');
    const loc1 = await createLocation(10);
    const loc2 = await createLocation(11);
    const loc3 = await createLocation(12);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc1.id })
      .expect(201);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc2.id })
      .expect(201);

    await request(ctx.app.getHttpServer())
      .post('/api/favorites')
      .set('Cookie', cookieHeader)
      .send({ locationId: loc3.id })
      .expect(201);

    // Removing the primary (position 0) promotes loc2 -> 0 and loc3 -> 1
    await request(ctx.app.getHttpServer())
      .delete(`/api/favorites/${loc1.id}`)
      .set('Cookie', cookieHeader)
      .expect(204);

    // Removing an already removed location returns 404
    await request(ctx.app.getHttpServer())
      .delete(`/api/favorites/${loc1.id}`)
      .set('Cookie', cookieHeader)
      .expect(404);

    const listRes = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(
      listRes.body.favorites.map(
        (item: { locationId: string; position: number }) => ({
          locationId: item.locationId,
          position: item.position,
        }),
      ),
    ).toEqual([
      { locationId: loc2.id, position: 0 },
      { locationId: loc3.id, position: 1 },
    ]);
  });

  it('atomically reorders FavoriteLocation entries so the User can change the primary favorite', async () => {
    const { cookieHeader } = await registerAndAuthenticate('reorder');
    const loc1 = await createLocation(20);
    const loc2 = await createLocation(21);
    const loc3 = await createLocation(22);

    const fav1 = (
      await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', cookieHeader)
        .send({ locationId: loc1.id })
        .expect(201)
    ).body.favorite;

    const fav2 = (
      await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', cookieHeader)
        .send({ locationId: loc2.id })
        .expect(201)
    ).body.favorite;

    const fav3 = (
      await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', cookieHeader)
        .send({ locationId: loc3.id })
        .expect(201)
    ).body.favorite;

    // Missing ID -> 400
    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', cookieHeader)
      .send({ orderedIds: [fav3.id, fav1.id] })
      .expect(400);

    // Duplicate ID -> 400
    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', cookieHeader)
      .send({ orderedIds: [fav3.id, fav3.id, fav1.id] })
      .expect(400);

    // Unknown ID -> 400
    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', cookieHeader)
      .send({ orderedIds: [fav3.id, fav1.id, 'unknown-fav-id'] })
      .expect(400);

    // Valid reorder: promote fav3 to primary (position 0)
    const reorderRes = await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', cookieHeader)
      .send({ orderedIds: [fav3.id, fav1.id, fav2.id] })
      .expect(200);

    expect(
      reorderRes.body.favorites.map(
        (item: { id: string; locationId: string; position: number }) => ({
          id: item.id,
          locationId: item.locationId,
          position: item.position,
        }),
      ),
    ).toEqual([
      { id: fav3.id, locationId: loc3.id, position: 0 },
      { id: fav1.id, locationId: loc1.id, position: 1 },
      { id: fav2.id, locationId: loc2.id, position: 2 },
    ]);

    // Verify persistence on GET /api/favorites
    const persisted = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', cookieHeader)
      .expect(200);

    expect(
      persisted.body.favorites.map((item: { id: string }) => item.id),
    ).toEqual([fav3.id, fav1.id, fav2.id]);
  });

  it('enforces strict FavoriteLocation isolation between different Users', async () => {
    const userA = await registerAndAuthenticate('iso-a');
    const userB = await registerAndAuthenticate('iso-b');
    const sharedLoc = await createLocation(30);
    const locB = await createLocation(31);

    const favA = (
      await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', userA.cookieHeader)
        .send({ locationId: sharedLoc.id })
        .expect(201)
    ).body.favorite;

    // User B can pin the same Location independently
    const favB1 = (
      await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', userB.cookieHeader)
        .send({ locationId: sharedLoc.id })
        .expect(201)
    ).body.favorite;

    const favB2 = (
      await request(ctx.app.getHttpServer())
        .post('/api/favorites')
        .set('Cookie', userB.cookieHeader)
        .send({ locationId: locB.id })
        .expect(201)
    ).body.favorite;

    // User A only sees their own favorite
    const listA = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', userA.cookieHeader)
      .expect(200);
    expect(listA.body.favorites.map((item: { id: string }) => item.id)).toEqual(
      [favA.id],
    );

    // User A cannot delete User B's exclusive location
    await request(ctx.app.getHttpServer())
      .delete(`/api/favorites/${locB.id}`)
      .set('Cookie', userA.cookieHeader)
      .expect(404);

    // User B cannot reorder using User A's favorite ID
    await request(ctx.app.getHttpServer())
      .patch('/api/favorites/reorder')
      .set('Cookie', userB.cookieHeader)
      .send({ orderedIds: [favA.id, favB2.id] })
      .expect(400);

    // User B's favorites remain intact
    const listB = await request(ctx.app.getHttpServer())
      .get('/api/favorites')
      .set('Cookie', userB.cookieHeader)
      .expect(200);
    expect(listB.body.favorites.map((item: { id: string }) => item.id)).toEqual(
      [favB1.id, favB2.id],
    );
  });
});

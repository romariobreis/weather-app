process.env.NODE_ENV = 'test';
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ||
  'postgresql://weather_test:weather_test_password@localhost:5433/weather_test?schema=public';

import { Inject, Injectable } from '@nestjs/common';
import { CurrentWeather, Forecast } from '../../domain/entities/weather.types';
import { CLOCK_PORT, Clock } from '../../domain/ports/clock.port';
import {
  WeatherCache,
  WeatherCacheKey,
} from '../../domain/ports/weather-cache.port';

const CURRENT_WEATHER_TTL_MS = 10 * 60 * 1000;
const FORECAST_TTL_MS = 30 * 60 * 1000;

interface CacheEntry<T> {
  value: T;
  expiresAtMs: number;
}

@Injectable()
export class InMemoryWeatherCacheAdapter implements WeatherCache {
  private readonly currentWeatherCache = new Map<
    string,
    CacheEntry<CurrentWeather>
  >();
  private readonly forecastCache = new Map<string, CacheEntry<Forecast>>();

  constructor(@Inject(CLOCK_PORT) private readonly clock: Clock) {}

  private buildKey(key: WeatherCacheKey): string {
    return `${key.latKey.toFixed(2)}:${key.lonKey.toFixed(2)}:${key.lang}`;
  }

  getCurrentWeather(key: WeatherCacheKey): CurrentWeather | null {
    const cacheKey = this.buildKey(key);
    const entry = this.currentWeatherCache.get(cacheKey);
    if (!entry) {
      return null;
    }

    if (this.clock.now().getTime() >= entry.expiresAtMs) {
      this.currentWeatherCache.delete(cacheKey);
      return null;
    }

    return entry.value;
  }

  setCurrentWeather(key: WeatherCacheKey, value: CurrentWeather): void {
    const cacheKey = this.buildKey(key);
    this.currentWeatherCache.set(cacheKey, {
      value,
      expiresAtMs: this.clock.now().getTime() + CURRENT_WEATHER_TTL_MS,
    });
  }

  getForecast(key: WeatherCacheKey): Forecast | null {
    const cacheKey = this.buildKey(key);
    const entry = this.forecastCache.get(cacheKey);
    if (!entry) {
      return null;
    }

    if (this.clock.now().getTime() >= entry.expiresAtMs) {
      this.forecastCache.delete(cacheKey);
      return null;
    }

    return entry.value;
  }

  setForecast(key: WeatherCacheKey, value: Forecast): void {
    const cacheKey = this.buildKey(key);
    this.forecastCache.set(cacheKey, {
      value,
      expiresAtMs: this.clock.now().getTime() + FORECAST_TTL_MS,
    });
  }
}

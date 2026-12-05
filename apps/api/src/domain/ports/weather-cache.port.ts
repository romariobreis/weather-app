import {
  CurrentWeather,
  Forecast,
  WeatherLanguage,
} from '../entities/weather.types';

export const WEATHER_CACHE_PORT = Symbol('WEATHER_CACHE_PORT');

export interface WeatherCacheKey {
  latKey: number;
  lonKey: number;
  lang: WeatherLanguage;
}

export interface WeatherCache {
  getCurrentWeather(key: WeatherCacheKey): CurrentWeather | null;
  setCurrentWeather(key: WeatherCacheKey, value: CurrentWeather): void;
  getForecast(key: WeatherCacheKey): Forecast | null;
  setForecast(key: WeatherCacheKey, value: Forecast): void;
}

import { Language } from './user.entity';

export type WeatherLanguage = 'pt_br' | 'en';

export function toWeatherLanguage(language: Language): WeatherLanguage {
  return language === 'EN' ? 'en' : 'pt_br';
}

export const WEATHER_LOOKUP_SOURCES = [
  'search',
  'geolocation',
  'favorite',
] as const;

export type WeatherLookupSource = (typeof WEATHER_LOOKUP_SOURCES)[number];

export interface CurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  tempMinC: number;
  tempMaxC: number;
  humidity: number;
  pressure: number;
  windSpeedMs: number;
  windDeg: number | null;
  cloudsPercent: number;
  visibilityMeters: number | null;
  conditionId: number;
  conditionMain: string;
  conditionDescription: string;
  conditionIcon: string;
  observedAt: string;
  timezoneOffsetSeconds: number;
  sunriseAt: string | null;
  sunsetAt: string | null;
}

export interface ForecastInterval {
  timestamp: string;
  temperatureC: number;
  feelsLikeC: number;
  tempMinC: number;
  tempMaxC: number;
  humidity: number;
  windSpeedMs: number;
  pop: number;
  conditionId: number;
  conditionMain: string;
  conditionDescription: string;
  conditionIcon: string;
}

export interface Forecast {
  timezoneOffsetSeconds: number;
  intervals: ForecastInterval[];
}

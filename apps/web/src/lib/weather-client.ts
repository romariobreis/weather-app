import type { ApiResult } from './auth-client';
import type { Locale } from './i18n/constants';
import type { TemperatureUnit } from './preferences';

export type WeatherLookupSource = 'search' | 'geolocation' | 'favorite';

export interface LocationSuggestion {
  name: string;
  state: string | null;
  country: string;
  lat: number;
  lon: number;
  latKey: number;
  lonKey: number;
}

export interface WeatherLocation {
  id: string;
  latKey: number;
  lonKey: number;
  lat: number;
  lon: number;
  name: string;
  state: string | null;
  country: string;
}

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

export interface WeatherLookupResponse {
  location: WeatherLocation;
  currentWeather: CurrentWeather;
  forecast: Forecast;
}

export interface FetchWeatherParams {
  lat: number;
  lon: number;
  source: WeatherLookupSource;
  name?: string;
  state?: string | null;
  country?: string;
}

async function fetchWithRefresh(
  url: string,
  signal?: AbortSignal,
): Promise<Response> {
  const send = () =>
    fetch(url, {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      signal,
    });

  let response = await send();
  if (response.status === 401) {
    const refreshResponse = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      signal,
    });
    if (refreshResponse.ok) {
      response = await send();
    }
  }
  return response;
}

export async function searchLocations(
  query: string,
  signal?: AbortSignal,
): Promise<ApiResult<{ locations: LocationSuggestion[] }>> {
  const params = new URLSearchParams({ q: query });
  const response = await fetchWithRefresh(
    `/api/weather/search?${params.toString()}`,
    signal,
  );

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { locations: LocationSuggestion[] };
  return { ok: true, status: response.status, data };
}

export async function fetchWeatherForLocation(
  input: FetchWeatherParams,
  signal?: AbortSignal,
): Promise<ApiResult<WeatherLookupResponse>> {
  const params = new URLSearchParams({
    lat: String(input.lat),
    lon: String(input.lon),
    source: input.source,
  });

  if (input.name) {
    params.set('name', input.name);
  }
  if (input.state) {
    params.set('state', input.state);
  }
  if (input.country) {
    params.set('country', input.country);
  }

  const response = await fetchWithRefresh(
    `/api/weather?${params.toString()}`,
    signal,
  );

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as WeatherLookupResponse;
  return { ok: true, status: response.status, data };
}

export function convertTemperature(
  tempC: number,
  unit: TemperatureUnit,
): number {
  return unit === 'FAHRENHEIT' ? (tempC * 9) / 5 + 32 : tempC;
}

export function formatTemperature(
  tempC: number,
  unit: TemperatureUnit,
): string {
  const value = Math.round(convertTemperature(tempC, unit));
  return `${value}°${unit === 'FAHRENHEIT' ? 'F' : 'C'}`;
}

export function formatWindSpeedKmh(windSpeedMs: number): string {
  return `${Math.round(windSpeedMs * 3.6)} km/h`;
}

export function formatLocationLabel(location: {
  name: string;
  state: string | null;
  country: string;
}): string {
  const parts = [location.name];
  if (location.state && location.state !== location.name) {
    parts.push(location.state);
  }
  if (location.country) {
    parts.push(location.country);
  }
  return parts.join(', ');
}

export interface ForecastDayGroup {
  dateKey: string;
  dayLabel: string;
  shortDateLabel: string;
  minTempC: number;
  maxTempC: number;
  conditionIcon: string;
  conditionDescription: string;
  maxPop: number;
  intervals: Array<
    ForecastInterval & {
      localTimeLabel: string;
    }
  >;
}

export function groupForecastByDay(
  forecast: Forecast,
  locale: Locale,
): ForecastDayGroup[] {
  const offsetMs = forecast.timezoneOffsetSeconds * 1000;
  const intlLocale = locale === 'en' ? 'en-US' : 'pt-BR';
  const buckets = new Map<
    string,
    {
      shiftedDate: Date;
      intervals: Array<ForecastInterval & { localTimeLabel: string }>;
    }
  >();

  for (const interval of forecast.intervals) {
    const utcMs = Date.parse(interval.timestamp);
    if (Number.isNaN(utcMs)) {
      continue;
    }
    const shifted = new Date(utcMs + offsetMs);
    const year = shifted.getUTCFullYear();
    const month = String(shifted.getUTCMonth() + 1).padStart(2, '0');
    const day = String(shifted.getUTCDate()).padStart(2, '0');
    const hours = String(shifted.getUTCHours()).padStart(2, '0');
    const minutes = String(shifted.getUTCMinutes()).padStart(2, '0');
    const dateKey = `${year}-${month}-${day}`;
    const localTimeLabel = `${hours}:${minutes}`;

    const existing = buckets.get(dateKey);
    if (existing) {
      existing.intervals.push({ ...interval, localTimeLabel });
    } else {
      buckets.set(dateKey, {
        shiftedDate: shifted,
        intervals: [{ ...interval, localTimeLabel }],
      });
    }
  }

  const dayFormatter = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'short',
    timeZone: 'UTC',
  });
  const dateFormatter = new Intl.DateTimeFormat(intlLocale, {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  });

  const groups: ForecastDayGroup[] = [];
  for (const [dateKey, bucket] of buckets.entries()) {
    const minTempC = Math.min(
      ...bucket.intervals.map((item) => item.tempMinC),
    );
    const maxTempC = Math.max(
      ...bucket.intervals.map((item) => item.tempMaxC),
    );
    const maxPop = Math.max(...bucket.intervals.map((item) => item.pop));
    const representative =
      bucket.intervals.find((item) => item.localTimeLabel === '12:00') ??
      bucket.intervals[Math.floor(bucket.intervals.length / 2)] ??
      bucket.intervals[0];

    groups.push({
      dateKey,
      dayLabel: dayFormatter.format(bucket.shiftedDate),
      shortDateLabel: dateFormatter.format(bucket.shiftedDate),
      minTempC,
      maxTempC,
      conditionIcon: representative.conditionIcon,
      conditionDescription: representative.conditionDescription,
      maxPop,
      intervals: bucket.intervals,
    });
  }

  return groups.slice(0, 5);
}

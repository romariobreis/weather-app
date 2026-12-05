import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  CurrentWeather,
  Forecast,
  ForecastInterval,
  WeatherLanguage,
} from '../../domain/entities/weather.types';
import { WeatherProviderError } from '../../domain/errors/weather.errors';
import {
  GeocodingResult,
  WeatherProvider,
} from '../../domain/ports/weather-provider.port';

interface OpenWeatherGeoItem {
  name: string;
  state?: string;
  country: string;
  lat: number;
  lon: number;
}

interface OpenWeatherCurrentResponse {
  dt: number;
  timezone: number;
  visibility?: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    humidity: number;
    pressure: number;
  };
  wind?: {
    speed?: number;
    deg?: number;
  };
  clouds?: {
    all?: number;
  };
  sys?: {
    sunrise?: number;
    sunset?: number;
  };
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
}

interface OpenWeatherForecastResponse {
  city?: {
    timezone?: number;
  };
  list: Array<{
    dt: number;
    pop?: number;
    main: {
      temp: number;
      feels_like: number;
      temp_min: number;
      temp_max: number;
      humidity: number;
    };
    wind?: {
      speed?: number;
    };
    weather: Array<{
      id: number;
      main: string;
      description: string;
      icon: string;
    }>;
  }>;
}

@Injectable()
export class OpenWeatherMapAdapter implements WeatherProvider {
  private readonly baseUrl = 'https://api.openweathermap.org';

  constructor(private readonly configService: ConfigService) {}

  private getApiKey(): string {
    const apiKey = this.configService.get<string>('OPENWEATHER_API_KEY')?.trim();
    if (!apiKey) {
      throw new WeatherProviderError('OPENWEATHER_API_KEY is not configured');
    }
    return apiKey;
  }

  private async fetchJson<T>(url: URL): Promise<T> {
    let response: Response;
    try {
      response = await fetch(url.toString(), {
        headers: { Accept: 'application/json' },
      });
    } catch {
      throw new WeatherProviderError(
        'Failed to reach OpenWeatherMap service',
      );
    }

    if (!response.ok) {
      throw new WeatherProviderError(
        `OpenWeatherMap responded with status ${response.status}`,
      );
    }

    return (await response.json()) as T;
  }

  async searchLocations(query: string): Promise<GeocodingResult[]> {
    const url = new URL('/geo/1.0/direct', this.baseUrl);
    url.searchParams.set('q', query);
    url.searchParams.set('limit', '5');
    url.searchParams.set('appid', this.getApiKey());

    const items = await this.fetchJson<OpenWeatherGeoItem[]>(url);
    return items.map((item) => ({
      name: item.name,
      state: item.state ?? null,
      country: item.country,
      lat: item.lat,
      lon: item.lon,
    }));
  }

  async reverseGeocode(
    lat: number,
    lon: number,
  ): Promise<GeocodingResult | null> {
    const url = new URL('/geo/1.0/reverse', this.baseUrl);
    url.searchParams.set('lat', String(lat));
    url.searchParams.set('lon', String(lon));
    url.searchParams.set('limit', '1');
    url.searchParams.set('appid', this.getApiKey());

    const items = await this.fetchJson<OpenWeatherGeoItem[]>(url);
    const first = items[0];
    if (!first) {
      return null;
    }

    return {
      name: first.name,
      state: first.state ?? null,
      country: first.country,
      lat: first.lat,
      lon: first.lon,
    };
  }

  async getCurrentWeather(
    lat: number,
    lon: number,
    lang: WeatherLanguage,
  ): Promise<CurrentWeather> {
    const url = new URL('/data/2.5/weather', this.baseUrl);
    url.searchParams.set('lat', String(lat));
    url.searchParams.set('lon', String(lon));
    url.searchParams.set('units', 'metric');
    url.searchParams.set('lang', lang);
    url.searchParams.set('appid', this.getApiKey());

    const data = await this.fetchJson<OpenWeatherCurrentResponse>(url);
    const condition = data.weather[0] ?? {
      id: 0,
      main: 'Unknown',
      description: '',
      icon: '01d',
    };

    return {
      temperatureC: data.main.temp,
      feelsLikeC: data.main.feels_like,
      tempMinC: data.main.temp_min,
      tempMaxC: data.main.temp_max,
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      windSpeedMs: data.wind?.speed ?? 0,
      windDeg: typeof data.wind?.deg === 'number' ? data.wind.deg : null,
      cloudsPercent: data.clouds?.all ?? 0,
      visibilityMeters:
        typeof data.visibility === 'number' ? data.visibility : null,
      conditionId: condition.id,
      conditionMain: condition.main,
      conditionDescription: condition.description,
      conditionIcon: condition.icon,
      observedAt: new Date(data.dt * 1000).toISOString(),
      timezoneOffsetSeconds: data.timezone ?? 0,
      sunriseAt:
        typeof data.sys?.sunrise === 'number'
          ? new Date(data.sys.sunrise * 1000).toISOString()
          : null,
      sunsetAt:
        typeof data.sys?.sunset === 'number'
          ? new Date(data.sys.sunset * 1000).toISOString()
          : null,
    };
  }

  async getForecast(
    lat: number,
    lon: number,
    lang: WeatherLanguage,
  ): Promise<Forecast> {
    const url = new URL('/data/2.5/forecast', this.baseUrl);
    url.searchParams.set('lat', String(lat));
    url.searchParams.set('lon', String(lon));
    url.searchParams.set('units', 'metric');
    url.searchParams.set('lang', lang);
    url.searchParams.set('appid', this.getApiKey());

    const data = await this.fetchJson<OpenWeatherForecastResponse>(url);
    const intervals: ForecastInterval[] = (data.list ?? []).map((entry) => {
      const condition = entry.weather[0] ?? {
        id: 0,
        main: 'Unknown',
        description: '',
        icon: '01d',
      };

      return {
        timestamp: new Date(entry.dt * 1000).toISOString(),
        temperatureC: entry.main.temp,
        feelsLikeC: entry.main.feels_like,
        tempMinC: entry.main.temp_min,
        tempMaxC: entry.main.temp_max,
        humidity: entry.main.humidity,
        windSpeedMs: entry.wind?.speed ?? 0,
        pop: typeof entry.pop === 'number' ? entry.pop : 0,
        conditionId: condition.id,
        conditionMain: condition.main,
        conditionDescription: condition.description,
        conditionIcon: condition.icon,
      };
    });

    return {
      timezoneOffsetSeconds: data.city?.timezone ?? 0,
      intervals,
    };
  }
}

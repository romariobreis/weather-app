import {
  CurrentWeather,
  Forecast,
  WeatherLanguage,
} from '../../src/domain/entities/weather.types';
import {
  GeocodingResult,
  WeatherProvider,
} from '../../src/domain/ports/weather-provider.port';

export interface WeatherCallRecord {
  lat: number;
  lon: number;
  lang: WeatherLanguage;
}

export class FakeWeatherProvider implements WeatherProvider {
  searchCalls: string[] = [];
  reverseGeocodeCalls: Array<{ lat: number; lon: number }> = [];
  currentWeatherCalls: WeatherCallRecord[] = [];
  forecastCalls: WeatherCallRecord[] = [];

  private searchResults = new Map<string, GeocodingResult[]>();
  private reverseResult: GeocodingResult | null = {
    name: 'São Paulo',
    state: 'São Paulo',
    country: 'BR',
    lat: -23.5505,
    lon: -46.6333,
  };

  setSearchResults(query: string, results: GeocodingResult[]): void {
    this.searchResults.set(query.trim().toLowerCase(), results);
  }

  setReverseGeocodeResult(result: GeocodingResult | null): void {
    this.reverseResult = result;
  }

  reset(): void {
    this.searchCalls = [];
    this.reverseGeocodeCalls = [];
    this.currentWeatherCalls = [];
    this.forecastCalls = [];
  }

  async searchLocations(query: string): Promise<GeocodingResult[]> {
    this.searchCalls.push(query);
    const key = query.trim().toLowerCase();
    return this.searchResults.get(key) ?? [];
  }

  async reverseGeocode(
    lat: number,
    lon: number,
  ): Promise<GeocodingResult | null> {
    this.reverseGeocodeCalls.push({ lat, lon });
    return this.reverseResult;
  }

  async getCurrentWeather(
    lat: number,
    lon: number,
    lang: WeatherLanguage,
  ): Promise<CurrentWeather> {
    this.currentWeatherCalls.push({ lat, lon, lang });
    const callIndex = this.currentWeatherCalls.length;
    return {
      temperatureC: 24 + callIndex * 0.5,
      feelsLikeC: 25 + callIndex * 0.5,
      tempMinC: 20,
      tempMaxC: 28,
      humidity: 65,
      pressure: 1014,
      windSpeedMs: 3.4,
      windDeg: 140,
      cloudsPercent: 20,
      visibilityMeters: 10000,
      conditionId: 801,
      conditionMain: 'Clouds',
      conditionDescription:
        lang === 'pt_br' ? 'algumas nuvens' : 'few clouds',
      conditionIcon: '02d',
      observedAt: '2026-04-01T12:00:00.000Z',
      timezoneOffsetSeconds: -10800,
      sunriseAt: '2026-04-01T09:15:00.000Z',
      sunsetAt: '2026-04-01T21:05:00.000Z',
    };
  }

  async getForecast(
    lat: number,
    lon: number,
    lang: WeatherLanguage,
  ): Promise<Forecast> {
    this.forecastCalls.push({ lat, lon, lang });
    const callIndex = this.forecastCalls.length;
    return {
      timezoneOffsetSeconds: -10800,
      intervals: [
        {
          timestamp: '2026-04-01T15:00:00.000Z',
          temperatureC: 26 + callIndex * 0.5,
          feelsLikeC: 27,
          tempMinC: 24,
          tempMaxC: 28,
          humidity: 60,
          windSpeedMs: 4.1,
          pop: 0.1,
          conditionId: 800,
          conditionMain: 'Clear',
          conditionDescription: lang === 'pt_br' ? 'céu limpo' : 'clear sky',
          conditionIcon: '01d',
        },
        {
          timestamp: '2026-04-02T15:00:00.000Z',
          temperatureC: 22,
          feelsLikeC: 22.5,
          tempMinC: 19,
          tempMaxC: 24,
          humidity: 78,
          windSpeedMs: 5.0,
          pop: 0.65,
          conditionId: 500,
          conditionMain: 'Rain',
          conditionDescription: lang === 'pt_br' ? 'chuva leve' : 'light rain',
          conditionIcon: '10d',
        },
      ],
    };
  }
}

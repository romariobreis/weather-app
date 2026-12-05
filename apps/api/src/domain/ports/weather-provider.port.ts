import {
  CurrentWeather,
  Forecast,
  WeatherLanguage,
} from '../entities/weather.types';

export const WEATHER_PROVIDER_PORT = Symbol('WEATHER_PROVIDER_PORT');

export interface GeocodingResult {
  name: string;
  state: string | null;
  country: string;
  lat: number;
  lon: number;
}

export interface WeatherProvider {
  searchLocations(query: string): Promise<GeocodingResult[]>;
  reverseGeocode(lat: number, lon: number): Promise<GeocodingResult | null>;
  getCurrentWeather(
    lat: number,
    lon: number,
    lang: WeatherLanguage,
  ): Promise<CurrentWeather>;
  getForecast(
    lat: number,
    lon: number,
    lang: WeatherLanguage,
  ): Promise<Forecast>;
}

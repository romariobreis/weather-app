import { Location } from '../../domain/entities/location.entity';
import {
  CurrentWeather,
  Forecast,
  toWeatherLanguage,
  WeatherLookupSource,
} from '../../domain/entities/weather.types';
import { UserNotFoundError } from '../../domain/errors/auth.errors';
import { LocationRepository } from '../../domain/ports/location.repository.port';
import { UserRepository } from '../../domain/ports/user.repository.port';
import { WeatherCache } from '../../domain/ports/weather-cache.port';
import { WeatherProvider } from '../../domain/ports/weather-provider.port';
import { Coordinates } from '../../domain/value-objects/coordinates.vo';
import { RecordSearchEntryUseCase } from './record-search-entry.use-case';

export interface GetWeatherForLocationInput {
  userId: string;
  lat: number;
  lon: number;
  source: WeatherLookupSource;
  name?: string;
  state?: string | null;
  country?: string;
}

export interface WeatherLookupResult {
  location: Location;
  currentWeather: CurrentWeather;
  forecast: Forecast;
}

export class GetWeatherForLocationUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly locationRepository: LocationRepository,
    private readonly weatherProvider: WeatherProvider,
    private readonly weatherCache: WeatherCache,
    private readonly recordSearchEntryUseCase: RecordSearchEntryUseCase,
  ) {}

  async execute(
    input: GetWeatherForLocationInput,
  ): Promise<WeatherLookupResult> {
    const user = await this.userRepository.findById(input.userId);
    if (!user) {
      throw new UserNotFoundError();
    }

    const coords = Coordinates.create(input.lat, input.lon);
    const location = await this.resolveLocation(coords, input);
    const lang = toWeatherLanguage(user.language);
    const cacheKey = {
      latKey: location.latKey,
      lonKey: location.lonKey,
      lang,
    };

    let currentWeather = this.weatherCache.getCurrentWeather(cacheKey);
    if (!currentWeather) {
      currentWeather = await this.weatherProvider.getCurrentWeather(
        location.lat,
        location.lon,
        lang,
      );
      this.weatherCache.setCurrentWeather(cacheKey, currentWeather);
    }

    let forecast = this.weatherCache.getForecast(cacheKey);
    if (!forecast) {
      forecast = await this.weatherProvider.getForecast(
        location.lat,
        location.lon,
        lang,
      );
      this.weatherCache.setForecast(cacheKey, forecast);
    }

    if (input.source === 'search') {
      await this.recordSearchEntryUseCase.execute({
        userId: user.id,
        locationId: location.id,
      });
    }

    return {
      location,
      currentWeather,
      forecast,
    };
  }

  private async resolveLocation(
    coords: Coordinates,
    input: GetWeatherForLocationInput,
  ): Promise<Location> {
    const existing = await this.locationRepository.findByKey(
      coords.latKey,
      coords.lonKey,
    );
    if (existing) {
      return existing;
    }

    const suppliedName = input.name?.trim();
    const suppliedCountry = input.country?.trim();
    const suppliedState = input.state?.trim() || null;

    if (suppliedName && suppliedCountry) {
      return this.locationRepository.upsert({
        latKey: coords.latKey,
        lonKey: coords.lonKey,
        lat: coords.lat,
        lon: coords.lon,
        name: suppliedName,
        state: suppliedState,
        country: suppliedCountry,
      });
    }

    const reversed = await this.weatherProvider.reverseGeocode(
      coords.lat,
      coords.lon,
    );

    return this.locationRepository.upsert({
      latKey: coords.latKey,
      lonKey: coords.lonKey,
      lat: reversed?.lat ?? coords.lat,
      lon: reversed?.lon ?? coords.lon,
      name:
        reversed?.name ??
        `${coords.latKey.toFixed(2)}, ${coords.lonKey.toFixed(2)}`,
      state: reversed?.state ?? null,
      country: reversed?.country ?? '',
    });
  }
}

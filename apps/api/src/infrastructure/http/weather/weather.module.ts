import { Module } from '@nestjs/common';
import { GetWeatherForLocationUseCase } from '../../../application/use-cases/get-weather-for-location.use-case';
import { RecordSearchEntryUseCase } from '../../../application/use-cases/record-search-entry.use-case';
import { SearchLocationsUseCase } from '../../../application/use-cases/search-locations.use-case';
import {
  LOCATION_REPOSITORY_PORT,
  LocationRepository,
} from '../../../domain/ports/location.repository.port';
import {
  USER_REPOSITORY_PORT,
  UserRepository,
} from '../../../domain/ports/user.repository.port';
import {
  WEATHER_CACHE_PORT,
  WeatherCache,
} from '../../../domain/ports/weather-cache.port';
import {
  WEATHER_PROVIDER_PORT,
  WeatherProvider,
} from '../../../domain/ports/weather-provider.port';
import { PrismaLocationRepository } from '../../persistence/prisma/prisma-location.repository';
import { InMemoryWeatherCacheAdapter } from '../../weather/in-memory-weather-cache.adapter';
import { OpenWeatherMapAdapter } from '../../weather/open-weather-map.adapter';
import { AuthModule } from '../auth/auth.module';
import { HistoryModule } from '../history/history.module';
import { WeatherController } from './weather.controller';

@Module({
  imports: [AuthModule, HistoryModule],
  controllers: [WeatherController],
  providers: [
    {
      provide: LOCATION_REPOSITORY_PORT,
      useClass: PrismaLocationRepository,
    },
    {
      provide: WEATHER_PROVIDER_PORT,
      useClass: OpenWeatherMapAdapter,
    },
    {
      provide: WEATHER_CACHE_PORT,
      useClass: InMemoryWeatherCacheAdapter,
    },
    {
      provide: SearchLocationsUseCase,
      useFactory: (weatherProvider: WeatherProvider): SearchLocationsUseCase =>
        new SearchLocationsUseCase(weatherProvider),
      inject: [WEATHER_PROVIDER_PORT],
    },
    {
      provide: GetWeatherForLocationUseCase,
      useFactory: (
        userRepository: UserRepository,
        locationRepository: LocationRepository,
        weatherProvider: WeatherProvider,
        weatherCache: WeatherCache,
        recordSearchEntryUseCase: RecordSearchEntryUseCase,
      ): GetWeatherForLocationUseCase =>
        new GetWeatherForLocationUseCase(
          userRepository,
          locationRepository,
          weatherProvider,
          weatherCache,
          recordSearchEntryUseCase,
        ),
      inject: [
        USER_REPOSITORY_PORT,
        LOCATION_REPOSITORY_PORT,
        WEATHER_PROVIDER_PORT,
        WEATHER_CACHE_PORT,
        RecordSearchEntryUseCase,
      ],
    },
  ],
  exports: [LOCATION_REPOSITORY_PORT],
})
export class WeatherModule {}

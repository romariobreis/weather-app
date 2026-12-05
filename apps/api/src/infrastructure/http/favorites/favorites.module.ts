import { Module } from '@nestjs/common';
import { AddFavoriteLocationUseCase } from '../../../application/use-cases/add-favorite-location.use-case';
import { ListFavoriteLocationsUseCase } from '../../../application/use-cases/list-favorite-locations.use-case';
import { RemoveFavoriteLocationUseCase } from '../../../application/use-cases/remove-favorite-location.use-case';
import { ReorderFavoriteLocationsUseCase } from '../../../application/use-cases/reorder-favorite-locations.use-case';
import {
  FAVORITE_LOCATION_REPOSITORY_PORT,
  FavoriteLocationRepository,
} from '../../../domain/ports/favorite-location.repository.port';
import {
  LOCATION_REPOSITORY_PORT,
  LocationRepository,
} from '../../../domain/ports/location.repository.port';
import { PrismaFavoriteLocationRepository } from '../../persistence/prisma/prisma-favorite-location.repository';
import { AuthModule } from '../auth/auth.module';
import { WeatherModule } from '../weather/weather.module';
import { FavoritesController } from './favorites.controller';

@Module({
  imports: [AuthModule, WeatherModule],
  controllers: [FavoritesController],
  providers: [
    {
      provide: FAVORITE_LOCATION_REPOSITORY_PORT,
      useClass: PrismaFavoriteLocationRepository,
    },
    {
      provide: ListFavoriteLocationsUseCase,
      useFactory: (
        favoriteLocationRepository: FavoriteLocationRepository,
      ): ListFavoriteLocationsUseCase =>
        new ListFavoriteLocationsUseCase(favoriteLocationRepository),
      inject: [FAVORITE_LOCATION_REPOSITORY_PORT],
    },
    {
      provide: AddFavoriteLocationUseCase,
      useFactory: (
        favoriteLocationRepository: FavoriteLocationRepository,
        locationRepository: LocationRepository,
      ): AddFavoriteLocationUseCase =>
        new AddFavoriteLocationUseCase(
          favoriteLocationRepository,
          locationRepository,
        ),
      inject: [FAVORITE_LOCATION_REPOSITORY_PORT, LOCATION_REPOSITORY_PORT],
    },
    {
      provide: RemoveFavoriteLocationUseCase,
      useFactory: (
        favoriteLocationRepository: FavoriteLocationRepository,
      ): RemoveFavoriteLocationUseCase =>
        new RemoveFavoriteLocationUseCase(favoriteLocationRepository),
      inject: [FAVORITE_LOCATION_REPOSITORY_PORT],
    },
    {
      provide: ReorderFavoriteLocationsUseCase,
      useFactory: (
        favoriteLocationRepository: FavoriteLocationRepository,
      ): ReorderFavoriteLocationsUseCase =>
        new ReorderFavoriteLocationsUseCase(favoriteLocationRepository),
      inject: [FAVORITE_LOCATION_REPOSITORY_PORT],
    },
  ],
})
export class FavoritesModule {}

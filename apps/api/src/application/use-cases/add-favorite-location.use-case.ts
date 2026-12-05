import { FavoriteLocation } from '../../domain/entities/favorite-location.entity';
import {
  FavoriteAlreadyExistsError,
  FavoriteLimitReachedError,
  FavoriteLocationTargetNotFoundError,
} from '../../domain/errors/favorite.errors';
import { MAX_FAVORITE_LOCATIONS } from '../../domain/policies/favorite-location.policy';
import { FavoriteLocationRepository } from '../../domain/ports/favorite-location.repository.port';
import { LocationRepository } from '../../domain/ports/location.repository.port';

export interface AddFavoriteLocationInput {
  userId: string;
  locationId: string;
}

export class AddFavoriteLocationUseCase {
  constructor(
    private readonly favoriteLocationRepository: FavoriteLocationRepository,
    private readonly locationRepository: LocationRepository,
  ) {}

  async execute(input: AddFavoriteLocationInput): Promise<FavoriteLocation> {
    const location = await this.locationRepository.findById(input.locationId);
    if (!location) {
      throw new FavoriteLocationTargetNotFoundError();
    }

    const existing =
      await this.favoriteLocationRepository.findByUserAndLocation(
        input.userId,
        input.locationId,
      );
    if (existing) {
      throw new FavoriteAlreadyExistsError();
    }

    const count = await this.favoriteLocationRepository.countByUserId(
      input.userId,
    );
    if (count >= MAX_FAVORITE_LOCATIONS) {
      throw new FavoriteLimitReachedError();
    }

    return this.favoriteLocationRepository.create({
      userId: input.userId,
      locationId: input.locationId,
      position: count,
    });
  }
}

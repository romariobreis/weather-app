import { FavoriteNotFoundError } from '../../domain/errors/favorite.errors';
import { FavoriteLocationRepository } from '../../domain/ports/favorite-location.repository.port';

export interface RemoveFavoriteLocationInput {
  userId: string;
  locationId: string;
}

export class RemoveFavoriteLocationUseCase {
  constructor(
    private readonly favoriteLocationRepository: FavoriteLocationRepository,
  ) {}

  async execute(input: RemoveFavoriteLocationInput): Promise<void> {
    const deleted =
      await this.favoriteLocationRepository.deleteByUserAndLocationAndCompact(
        input.userId,
        input.locationId,
      );
    if (!deleted) {
      throw new FavoriteNotFoundError();
    }
  }
}

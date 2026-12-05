import { FavoriteLocation } from '../../domain/entities/favorite-location.entity';
import { FavoriteLocationRepository } from '../../domain/ports/favorite-location.repository.port';

export class ListFavoriteLocationsUseCase {
  constructor(
    private readonly favoriteLocationRepository: FavoriteLocationRepository,
  ) {}

  async execute(userId: string): Promise<FavoriteLocation[]> {
    return this.favoriteLocationRepository.findAllByUserId(userId);
  }
}

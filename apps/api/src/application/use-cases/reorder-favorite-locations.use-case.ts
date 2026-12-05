import { FavoriteLocation } from '../../domain/entities/favorite-location.entity';
import { InvalidFavoriteOrderError } from '../../domain/errors/favorite.errors';
import { FavoriteLocationRepository } from '../../domain/ports/favorite-location.repository.port';

export interface ReorderFavoriteLocationsInput {
  userId: string;
  orderedIds: string[];
}

export class ReorderFavoriteLocationsUseCase {
  constructor(
    private readonly favoriteLocationRepository: FavoriteLocationRepository,
  ) {}

  async execute(
    input: ReorderFavoriteLocationsInput,
  ): Promise<FavoriteLocation[]> {
    const existing = await this.favoriteLocationRepository.findAllByUserId(
      input.userId,
    );

    if (input.orderedIds.length !== existing.length) {
      throw new InvalidFavoriteOrderError(
        'orderedIds must contain every favorite location owned by the user',
      );
    }

    const uniqueIds = new Set(input.orderedIds);
    if (uniqueIds.size !== input.orderedIds.length) {
      throw new InvalidFavoriteOrderError(
        'orderedIds must not contain duplicate IDs',
      );
    }

    const ownedIds = new Set(existing.map((item) => item.id));
    for (const id of input.orderedIds) {
      if (!ownedIds.has(id)) {
        throw new InvalidFavoriteOrderError(
          'orderedIds contains an ID that does not belong to the user',
        );
      }
    }

    if (input.orderedIds.length === 0) {
      return [];
    }

    return this.favoriteLocationRepository.reorder(
      input.userId,
      input.orderedIds,
    );
  }
}

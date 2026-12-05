import { FavoriteLocation } from '../entities/favorite-location.entity';

export const FAVORITE_LOCATION_REPOSITORY_PORT = Symbol(
  'FAVORITE_LOCATION_REPOSITORY_PORT',
);

export interface CreateFavoriteLocationInput {
  userId: string;
  locationId: string;
  position: number;
}

export interface FavoriteLocationRepository {
  findAllByUserId(userId: string): Promise<FavoriteLocation[]>;
  findByUserAndLocation(
    userId: string,
    locationId: string,
  ): Promise<FavoriteLocation | null>;
  countByUserId(userId: string): Promise<number>;
  create(input: CreateFavoriteLocationInput): Promise<FavoriteLocation>;
  deleteByUserAndLocationAndCompact(
    userId: string,
    locationId: string,
  ): Promise<boolean>;
  reorder(userId: string, orderedIds: string[]): Promise<FavoriteLocation[]>;
}

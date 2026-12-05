import {
  FavoriteLocation as PrismaFavoriteLocation,
  Location as PrismaLocation,
} from '@prisma/client';
import { FavoriteLocation } from '../../../../domain/entities/favorite-location.entity';
import { toDomainLocation } from './location.mapper';

export type PrismaFavoriteLocationWithLocation = PrismaFavoriteLocation & {
  location: PrismaLocation;
};

export function toDomainFavoriteLocation(
  record: PrismaFavoriteLocationWithLocation,
): FavoriteLocation {
  return new FavoriteLocation({
    id: record.id,
    userId: record.userId,
    locationId: record.locationId,
    position: record.position,
    createdAt: record.createdAt,
    location: toDomainLocation(record.location),
  });
}

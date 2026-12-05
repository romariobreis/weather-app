import {
  Location as PrismaLocation,
  SearchEntry as PrismaSearchEntry,
} from '@prisma/client';
import { SearchEntry } from '../../../../domain/entities/search-entry.entity';
import { toDomainLocation } from './location.mapper';

export type PrismaSearchEntryWithLocation = PrismaSearchEntry & {
  location: PrismaLocation;
};

export function toDomainSearchEntry(
  record: PrismaSearchEntryWithLocation,
): SearchEntry {
  return new SearchEntry({
    id: record.id,
    userId: record.userId,
    locationId: record.locationId,
    location: toDomainLocation(record.location),
    searchedAt: record.searchedAt,
  });
}

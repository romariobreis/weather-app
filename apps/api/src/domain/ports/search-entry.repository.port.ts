import { SearchEntry } from '../entities/search-entry.entity';

export const SEARCH_ENTRY_REPOSITORY_PORT = Symbol(
  'SEARCH_ENTRY_REPOSITORY_PORT',
);

export interface SearchEntryRepository {
  upsert(
    userId: string,
    locationId: string,
    searchedAt: Date,
  ): Promise<SearchEntry>;
  findRecentByUserId(userId: string, limit: number): Promise<SearchEntry[]>;
  deleteByIdForUser(id: string, userId: string): Promise<boolean>;
  clearByUserId(userId: string): Promise<void>;
}

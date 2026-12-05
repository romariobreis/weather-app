import {
  MAX_RECENT_SEARCH_ENTRIES,
  SearchEntry,
} from '../../domain/entities/search-entry.entity';
import { SearchEntryRepository } from '../../domain/ports/search-entry.repository.port';

export class ListSearchHistoryUseCase {
  constructor(private readonly searchEntryRepository: SearchEntryRepository) {}

  async execute(userId: string): Promise<SearchEntry[]> {
    return this.searchEntryRepository.findRecentByUserId(
      userId,
      MAX_RECENT_SEARCH_ENTRIES,
    );
  }
}

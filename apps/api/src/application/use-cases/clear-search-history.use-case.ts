import { SearchEntryRepository } from '../../domain/ports/search-entry.repository.port';

export class ClearSearchHistoryUseCase {
  constructor(private readonly searchEntryRepository: SearchEntryRepository) {}

  async execute(userId: string): Promise<void> {
    await this.searchEntryRepository.clearByUserId(userId);
  }
}

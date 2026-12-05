import { SearchEntry } from '../../domain/entities/search-entry.entity';
import { Clock } from '../../domain/ports/clock.port';
import { SearchEntryRepository } from '../../domain/ports/search-entry.repository.port';

export interface RecordSearchEntryInput {
  userId: string;
  locationId: string;
}

export class RecordSearchEntryUseCase {
  constructor(
    private readonly searchEntryRepository: SearchEntryRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: RecordSearchEntryInput): Promise<SearchEntry> {
    return this.searchEntryRepository.upsert(
      input.userId,
      input.locationId,
      this.clock.now(),
    );
  }
}

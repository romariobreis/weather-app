import { SearchEntryNotFoundError } from '../../domain/errors/history.errors';
import { SearchEntryRepository } from '../../domain/ports/search-entry.repository.port';

export interface DeleteSearchEntryInput {
  userId: string;
  entryId: string;
}

export class DeleteSearchEntryUseCase {
  constructor(private readonly searchEntryRepository: SearchEntryRepository) {}

  async execute(input: DeleteSearchEntryInput): Promise<void> {
    const deleted = await this.searchEntryRepository.deleteByIdForUser(
      input.entryId,
      input.userId,
    );

    if (!deleted) {
      throw new SearchEntryNotFoundError();
    }
  }
}

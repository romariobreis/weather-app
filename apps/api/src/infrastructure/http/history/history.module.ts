import { Module } from '@nestjs/common';
import { ClearSearchHistoryUseCase } from '../../../application/use-cases/clear-search-history.use-case';
import { DeleteSearchEntryUseCase } from '../../../application/use-cases/delete-search-entry.use-case';
import { ListSearchHistoryUseCase } from '../../../application/use-cases/list-search-history.use-case';
import { RecordSearchEntryUseCase } from '../../../application/use-cases/record-search-entry.use-case';
import { CLOCK_PORT, Clock } from '../../../domain/ports/clock.port';
import {
  SEARCH_ENTRY_REPOSITORY_PORT,
  SearchEntryRepository,
} from '../../../domain/ports/search-entry.repository.port';
import { PrismaSearchEntryRepository } from '../../persistence/prisma/prisma-search-entry.repository';
import { AuthModule } from '../auth/auth.module';
import { HistoryController } from './history.controller';

@Module({
  imports: [AuthModule],
  controllers: [HistoryController],
  providers: [
    {
      provide: SEARCH_ENTRY_REPOSITORY_PORT,
      useClass: PrismaSearchEntryRepository,
    },
    {
      provide: RecordSearchEntryUseCase,
      useFactory: (
        searchEntryRepository: SearchEntryRepository,
        clock: Clock,
      ): RecordSearchEntryUseCase =>
        new RecordSearchEntryUseCase(searchEntryRepository, clock),
      inject: [SEARCH_ENTRY_REPOSITORY_PORT, CLOCK_PORT],
    },
    {
      provide: ListSearchHistoryUseCase,
      useFactory: (
        searchEntryRepository: SearchEntryRepository,
      ): ListSearchHistoryUseCase =>
        new ListSearchHistoryUseCase(searchEntryRepository),
      inject: [SEARCH_ENTRY_REPOSITORY_PORT],
    },
    {
      provide: DeleteSearchEntryUseCase,
      useFactory: (
        searchEntryRepository: SearchEntryRepository,
      ): DeleteSearchEntryUseCase =>
        new DeleteSearchEntryUseCase(searchEntryRepository),
      inject: [SEARCH_ENTRY_REPOSITORY_PORT],
    },
    {
      provide: ClearSearchHistoryUseCase,
      useFactory: (
        searchEntryRepository: SearchEntryRepository,
      ): ClearSearchHistoryUseCase =>
        new ClearSearchHistoryUseCase(searchEntryRepository),
      inject: [SEARCH_ENTRY_REPOSITORY_PORT],
    },
  ],
  exports: [SEARCH_ENTRY_REPOSITORY_PORT, RecordSearchEntryUseCase],
})
export class HistoryModule {}

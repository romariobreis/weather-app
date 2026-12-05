import {
  Controller,
  Delete,
  Get,
  NotFoundException,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ClearSearchHistoryUseCase } from '../../../application/use-cases/clear-search-history.use-case';
import { DeleteSearchEntryUseCase } from '../../../application/use-cases/delete-search-entry.use-case';
import { ListSearchHistoryUseCase } from '../../../application/use-cases/list-search-history.use-case';
import { SearchEntry } from '../../../domain/entities/search-entry.entity';
import { SearchEntryNotFoundError } from '../../../domain/errors/history.errors';
import { AccessTokenPayload } from '../../../domain/ports/token-service.port';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LocationResponseDto } from '../weather/weather.controller';

export interface SearchEntryResponseDto {
  id: string;
  searchedAt: string;
  location: LocationResponseDto;
}

function toSearchEntryResponseDto(entry: SearchEntry): SearchEntryResponseDto {
  return {
    id: entry.id,
    searchedAt: entry.searchedAt.toISOString(),
    location: {
      id: entry.location.id,
      latKey: entry.location.latKey,
      lonKey: entry.location.lonKey,
      lat: entry.location.lat,
      lon: entry.location.lon,
      name: entry.location.name,
      state: entry.location.state,
      country: entry.location.country,
    },
  };
}

@Controller('history')
@UseGuards(JwtAuthGuard)
export class HistoryController {
  constructor(
    private readonly listSearchHistoryUseCase: ListSearchHistoryUseCase,
    private readonly deleteSearchEntryUseCase: DeleteSearchEntryUseCase,
    private readonly clearSearchHistoryUseCase: ClearSearchHistoryUseCase,
  ) {}

  @Get()
  async listHistory(
    @CurrentUser() payload: AccessTokenPayload,
  ): Promise<{ entries: SearchEntryResponseDto[] }> {
    const entries = await this.listSearchHistoryUseCase.execute(payload.sub);
    return {
      entries: entries.map(toSearchEntryResponseDto),
    };
  }

  @Delete(':id')
  async deleteEntry(
    @CurrentUser() payload: AccessTokenPayload,
    @Param('id') entryId: string,
  ): Promise<{ deleted: true }> {
    try {
      await this.deleteSearchEntryUseCase.execute({
        userId: payload.sub,
        entryId,
      });
      return { deleted: true };
    } catch (error) {
      if (error instanceof SearchEntryNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Delete()
  async clearHistory(
    @CurrentUser() payload: AccessTokenPayload,
  ): Promise<{ cleared: true }> {
    await this.clearSearchHistoryUseCase.execute(payload.sub);
    return { cleared: true };
  }
}

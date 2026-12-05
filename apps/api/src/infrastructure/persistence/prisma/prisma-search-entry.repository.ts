import { Injectable } from '@nestjs/common';
import { SearchEntry } from '../../../domain/entities/search-entry.entity';
import { SearchEntryRepository } from '../../../domain/ports/search-entry.repository.port';
import { toDomainSearchEntry } from './mappers/search-entry.mapper';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaSearchEntryRepository implements SearchEntryRepository {
  constructor(private readonly prisma: PrismaService) {}

  async upsert(
    userId: string,
    locationId: string,
    searchedAt: Date,
  ): Promise<SearchEntry> {
    const record = await this.prisma.searchEntry.upsert({
      where: {
        userId_locationId: {
          userId,
          locationId,
        },
      },
      create: {
        userId,
        locationId,
        searchedAt,
      },
      update: {
        searchedAt,
      },
      include: {
        location: true,
      },
    });

    return toDomainSearchEntry(record);
  }

  async findRecentByUserId(
    userId: string,
    limit: number,
  ): Promise<SearchEntry[]> {
    const records = await this.prisma.searchEntry.findMany({
      where: { userId },
      orderBy: [{ searchedAt: 'desc' }, { id: 'desc' }],
      take: limit,
      include: {
        location: true,
      },
    });

    return records.map(toDomainSearchEntry);
  }

  async deleteByIdForUser(id: string, userId: string): Promise<boolean> {
    const result = await this.prisma.searchEntry.deleteMany({
      where: { id, userId },
    });

    return result.count > 0;
  }

  async clearByUserId(userId: string): Promise<void> {
    await this.prisma.searchEntry.deleteMany({
      where: { userId },
    });
  }
}

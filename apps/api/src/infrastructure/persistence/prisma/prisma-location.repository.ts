import { Injectable } from '@nestjs/common';
import { Location } from '../../../domain/entities/location.entity';
import {
  LocationRepository,
  UpsertLocationInput,
} from '../../../domain/ports/location.repository.port';
import { toDomainLocation } from './mappers/location.mapper';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaLocationRepository implements LocationRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Location | null> {
    const record = await this.prisma.location.findUnique({
      where: { id },
    });

    return record ? toDomainLocation(record) : null;
  }

  async findByKey(latKey: number, lonKey: number): Promise<Location | null> {
    const record = await this.prisma.location.findUnique({
      where: {
        latKey_lonKey: {
          latKey,
          lonKey,
        },
      },
    });

    return record ? toDomainLocation(record) : null;
  }

  async upsert(input: UpsertLocationInput): Promise<Location> {
    const record = await this.prisma.location.upsert({
      where: {
        latKey_lonKey: {
          latKey: input.latKey,
          lonKey: input.lonKey,
        },
      },
      create: {
        latKey: input.latKey,
        lonKey: input.lonKey,
        lat: input.lat,
        lon: input.lon,
        name: input.name,
        state: input.state,
        country: input.country,
      },
      update: {
        lat: input.lat,
        lon: input.lon,
        name: input.name,
        state: input.state,
        country: input.country,
      },
    });

    return toDomainLocation(record);
  }
}

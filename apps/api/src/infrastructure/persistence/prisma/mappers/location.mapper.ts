import { Location as PrismaLocation } from '@prisma/client';
import { Location } from '../../../../domain/entities/location.entity';

export function toDomainLocation(record: PrismaLocation): Location {
  return new Location({
    id: record.id,
    latKey: record.latKey,
    lonKey: record.lonKey,
    lat: record.lat,
    lon: record.lon,
    name: record.name,
    state: record.state,
    country: record.country,
    createdAt: record.createdAt,
  });
}

import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { FavoriteLocation } from '../../../domain/entities/favorite-location.entity';
import { FavoriteAlreadyExistsError } from '../../../domain/errors/favorite.errors';
import {
  CreateFavoriteLocationInput,
  FavoriteLocationRepository,
} from '../../../domain/ports/favorite-location.repository.port';
import { toDomainFavoriteLocation } from './mappers/favorite-location.mapper';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaFavoriteLocationRepository
  implements FavoriteLocationRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async findAllByUserId(userId: string): Promise<FavoriteLocation[]> {
    const records = await this.prisma.favoriteLocation.findMany({
      where: { userId },
      include: { location: true },
      orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
    });

    return records.map(toDomainFavoriteLocation);
  }

  async findByUserAndLocation(
    userId: string,
    locationId: string,
  ): Promise<FavoriteLocation | null> {
    const record = await this.prisma.favoriteLocation.findUnique({
      where: {
        userId_locationId: {
          userId,
          locationId,
        },
      },
      include: { location: true },
    });

    return record ? toDomainFavoriteLocation(record) : null;
  }

  async countByUserId(userId: string): Promise<number> {
    return this.prisma.favoriteLocation.count({
      where: { userId },
    });
  }

  async create(input: CreateFavoriteLocationInput): Promise<FavoriteLocation> {
    try {
      const record = await this.prisma.favoriteLocation.create({
        data: {
          userId: input.userId,
          locationId: input.locationId,
          position: input.position,
        },
        include: { location: true },
      });

      return toDomainFavoriteLocation(record);
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new FavoriteAlreadyExistsError();
      }
      throw error;
    }
  }

  async deleteByUserAndLocationAndCompact(
    userId: string,
    locationId: string,
  ): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.favoriteLocation.findUnique({
        where: {
          userId_locationId: {
            userId,
            locationId,
          },
        },
      });

      if (!existing) {
        return false;
      }

      await tx.favoriteLocation.delete({
        where: { id: existing.id },
      });

      const remaining = await tx.favoriteLocation.findMany({
        where: { userId },
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      });

      for (let index = 0; index < remaining.length; index++) {
        if (remaining[index].position !== index) {
          await tx.favoriteLocation.update({
            where: { id: remaining[index].id },
            data: { position: index },
          });
        }
      }

      return true;
    });
  }

  async reorder(
    userId: string,
    orderedIds: string[],
  ): Promise<FavoriteLocation[]> {
    return this.prisma.$transaction(async (tx) => {
      for (let index = 0; index < orderedIds.length; index++) {
        await tx.favoriteLocation.updateMany({
          where: {
            id: orderedIds[index],
            userId,
          },
          data: {
            position: index,
          },
        });
      }

      const updated = await tx.favoriteLocation.findMany({
        where: { userId },
        include: { location: true },
        orderBy: [{ position: 'asc' }, { createdAt: 'asc' }],
      });

      return updated.map(toDomainFavoriteLocation);
    });
  }
}

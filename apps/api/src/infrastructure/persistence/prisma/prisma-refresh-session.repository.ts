import { Injectable } from '@nestjs/common';
import { RefreshSession } from '../../../domain/entities/refresh-session.entity';
import {
  CreateRefreshSessionInput,
  RefreshSessionRepository,
} from '../../../domain/ports/refresh-session.repository.port';
import { toDomainRefreshSession } from './mappers/refresh-session.mapper';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaRefreshSessionRepository
  implements RefreshSessionRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async create(input: CreateRefreshSessionInput): Promise<RefreshSession> {
    const record = await this.prisma.refreshSession.create({
      data: {
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
    });
    return toDomainRefreshSession(record);
  }

  async findByTokenHash(tokenHash: string): Promise<RefreshSession | null> {
    const record = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
    });
    return record ? toDomainRefreshSession(record) : null;
  }

  async revokeByTokenHash(tokenHash: string, revokedAt: Date): Promise<void> {
    await this.prisma.refreshSession.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt,
      },
    });
  }

  async revokeAllForUser(userId: string, revokedAt: Date): Promise<void> {
    await this.prisma.refreshSession.updateMany({
      where: {
        userId,
        revokedAt: null,
      },
      data: {
        revokedAt,
      },
    });
  }
}

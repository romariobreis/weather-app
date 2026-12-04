import { RefreshSession as PrismaRefreshSession } from '@prisma/client';
import { RefreshSession } from '../../../../domain/entities/refresh-session.entity';

export function toDomainRefreshSession(
  record: PrismaRefreshSession,
): RefreshSession {
  return new RefreshSession({
    id: record.id,
    userId: record.userId,
    tokenHash: record.tokenHash,
    expiresAt: record.expiresAt,
    revokedAt: record.revokedAt,
    createdAt: record.createdAt,
  });
}

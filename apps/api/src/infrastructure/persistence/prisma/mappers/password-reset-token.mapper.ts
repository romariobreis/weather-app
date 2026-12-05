import { PasswordResetToken as PrismaPasswordResetToken } from '@prisma/client';
import { PasswordResetToken } from '../../../../domain/entities/password-reset-token.entity';

export function toDomainPasswordResetToken(
  record: PrismaPasswordResetToken,
): PasswordResetToken {
  return new PasswordResetToken({
    id: record.id,
    userId: record.userId,
    tokenHash: record.tokenHash,
    expiresAt: record.expiresAt,
    usedAt: record.usedAt,
    createdAt: record.createdAt,
  });
}

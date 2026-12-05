import { Injectable } from '@nestjs/common';
import { PasswordResetToken } from '../../../domain/entities/password-reset-token.entity';
import {
  CreatePasswordResetTokenInput,
  PasswordResetTokenRepository,
} from '../../../domain/ports/password-reset-token.repository.port';
import { toDomainPasswordResetToken } from './mappers/password-reset-token.mapper';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaPasswordResetTokenRepository
  implements PasswordResetTokenRepository
{
  constructor(private readonly prisma: PrismaService) {}

  async create(
    input: CreatePasswordResetTokenInput,
  ): Promise<PasswordResetToken> {
    const record = await this.prisma.passwordResetToken.create({
      data: {
        userId: input.userId,
        tokenHash: input.tokenHash,
        expiresAt: input.expiresAt,
      },
    });
    return toDomainPasswordResetToken(record);
  }

  async findByTokenHash(tokenHash: string): Promise<PasswordResetToken | null> {
    const record = await this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
    });
    return record ? toDomainPasswordResetToken(record) : null;
  }

  async markAsUsedIfUnused(id: string, usedAt: Date): Promise<boolean> {
    const result = await this.prisma.passwordResetToken.updateMany({
      where: {
        id,
        usedAt: null,
      },
      data: {
        usedAt,
      },
    });
    return result.count === 1;
  }
}

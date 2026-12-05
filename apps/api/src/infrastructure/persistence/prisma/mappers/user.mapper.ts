import { User as PrismaUser } from '@prisma/client';
import { User } from '../../../../domain/entities/user.entity';

export function toDomainUser(record: PrismaUser): User {
  return new User({
    id: record.id,
    name: record.name,
    email: record.email,
    passwordHash: record.passwordHash,
    googleId: record.googleId,
    temperatureUnit: record.temperatureUnit,
    language: record.language,
    theme: record.theme,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
  });
}

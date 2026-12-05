import { Injectable } from '@nestjs/common';
import { User } from '../../../domain/entities/user.entity';
import {
  CreateUserInput,
  UpdateUserPreferencesInput,
  UserRepository,
} from '../../../domain/ports/user.repository.port';
import { toDomainUser } from './mappers/user.mapper';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { id } });
    return record ? toDomainUser(record) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { email } });
    return record ? toDomainUser(record) : null;
  }

  async findByGoogleId(googleId: string): Promise<User | null> {
    const record = await this.prisma.user.findUnique({ where: { googleId } });
    return record ? toDomainUser(record) : null;
  }

  async create(input: CreateUserInput): Promise<User> {
    const record = await this.prisma.user.create({
      data: {
        name: input.name,
        email: input.email,
        passwordHash: input.passwordHash,
        googleId: input.googleId ?? null,
      },
    });
    return toDomainUser(record);
  }

  async updatePreferences(
    userId: string,
    input: UpdateUserPreferencesInput,
  ): Promise<User> {
    const record = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(input.temperatureUnit !== undefined
          ? { temperatureUnit: input.temperatureUnit }
          : {}),
        ...(input.language !== undefined ? { language: input.language } : {}),
        ...(input.theme !== undefined ? { theme: input.theme } : {}),
      },
    });
    return toDomainUser(record);
  }

  async updatePasswordHash(
    userId: string,
    passwordHash: string,
  ): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async linkGoogleId(userId: string, googleId: string): Promise<User> {
    const record = await this.prisma.user.update({
      where: { id: userId },
      data: { googleId },
    });
    return toDomainUser(record);
  }
}

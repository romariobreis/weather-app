import { Injectable } from '@nestjs/common';
import { DatabaseHealthPort } from '../../../domain/ports/database-health.port';
import { PrismaService } from './prisma.service';

@Injectable()
export class PrismaDatabaseHealthAdapter implements DatabaseHealthPort {
  constructor(private readonly prisma: PrismaService) {}

  async isHealthy(): Promise<boolean> {
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      return true;
    } catch {
      return false;
    }
  }
}

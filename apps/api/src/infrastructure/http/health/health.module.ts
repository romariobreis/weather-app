import { Module } from '@nestjs/common';
import { CheckHealthUseCase } from '../../../application/use-cases/check-health.use-case';
import { CLOCK_PORT, Clock } from '../../../domain/ports/clock.port';
import {
  DATABASE_HEALTH_PORT,
  DatabaseHealthPort,
} from '../../../domain/ports/database-health.port';
import { PrismaDatabaseHealthAdapter } from '../../persistence/prisma/prisma-database-health.adapter';
import { HealthController } from './health.controller';

@Module({
  controllers: [HealthController],
  providers: [
    {
      provide: DATABASE_HEALTH_PORT,
      useClass: PrismaDatabaseHealthAdapter,
    },
    {
      provide: CheckHealthUseCase,
      useFactory: (
        databaseHealth: DatabaseHealthPort,
        clock: Clock,
      ): CheckHealthUseCase => new CheckHealthUseCase(databaseHealth, clock),
      inject: [DATABASE_HEALTH_PORT, CLOCK_PORT],
    },
  ],
})
export class HealthModule {}

import { Clock } from '../../domain/ports/clock.port';
import { DatabaseHealthPort } from '../../domain/ports/database-health.port';

export interface HealthCheckResult {
  status: 'ok' | 'error';
  database: 'up' | 'down';
  timestamp: string;
}

export class CheckHealthUseCase {
  constructor(
    private readonly databaseHealth: DatabaseHealthPort,
    private readonly clock: Clock,
  ) {}

  async execute(): Promise<HealthCheckResult> {
    const dbUp = await this.databaseHealth.isHealthy();

    return {
      status: dbUp ? 'ok' : 'error',
      database: dbUp ? 'up' : 'down',
      timestamp: this.clock.now().toISOString(),
    };
  }
}

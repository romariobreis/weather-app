import {
  Controller,
  Get,
  Query,
  ServiceUnavailableException,
} from '@nestjs/common';
import {
  CheckHealthUseCase,
  HealthCheckResult,
} from '../../../application/use-cases/check-health.use-case';
import { HealthQueryDto } from './dto/health-query.dto';

@Controller('health')
export class HealthController {
  constructor(private readonly checkHealth: CheckHealthUseCase) {}

  @Get()
  async getHealth(
    @Query() _query: HealthQueryDto,
  ): Promise<HealthCheckResult> {
    const result = await this.checkHealth.execute();
    if (result.status !== 'ok') {
      throw new ServiceUnavailableException(result);
    }
    return result;
  }
}

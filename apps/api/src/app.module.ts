import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClockModule } from './infrastructure/clock/clock.module';
import { AuthModule } from './infrastructure/http/auth/auth.module';
import { HealthModule } from './infrastructure/http/health/health.module';
import { PrismaModule } from './infrastructure/persistence/prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ClockModule,
    PrismaModule,
    HealthModule,
    AuthModule,
  ],
})
export class AppModule {}

import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ClockModule } from './infrastructure/clock/clock.module';
import { AuthModule } from './infrastructure/http/auth/auth.module';
import { FavoritesModule } from './infrastructure/http/favorites/favorites.module';
import { HealthModule } from './infrastructure/http/health/health.module';
import { HistoryModule } from './infrastructure/http/history/history.module';
import { UsersModule } from './infrastructure/http/users/users.module';
import { WeatherModule } from './infrastructure/http/weather/weather.module';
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
    UsersModule,
    HistoryModule,
    WeatherModule,
    FavoritesModule,
  ],
})
export class AppModule {}

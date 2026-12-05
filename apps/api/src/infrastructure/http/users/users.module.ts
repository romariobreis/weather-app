import { Module } from '@nestjs/common';
import { UpdateUserPreferencesUseCase } from '../../../application/use-cases/update-user-preferences.use-case';
import {
  USER_REPOSITORY_PORT,
  UserRepository,
} from '../../../domain/ports/user.repository.port';
import { AuthModule } from '../auth/auth.module';
import { UsersController } from './users.controller';

@Module({
  imports: [AuthModule],
  controllers: [UsersController],
  providers: [
    {
      provide: UpdateUserPreferencesUseCase,
      useFactory: (
        userRepository: UserRepository,
      ): UpdateUserPreferencesUseCase =>
        new UpdateUserPreferencesUseCase(userRepository),
      inject: [USER_REPOSITORY_PORT],
    },
  ],
})
export class UsersModule {}

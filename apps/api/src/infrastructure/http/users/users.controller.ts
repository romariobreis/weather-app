import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { UpdateUserPreferencesUseCase } from '../../../application/use-cases/update-user-preferences.use-case';
import { UserNotFoundError } from '../../../domain/errors/auth.errors';
import { AccessTokenPayload } from '../../../domain/ports/token-service.port';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { toUserResponse, UserResponseDto } from '../auth/user-response.mapper';
import { UpdateUserPreferencesDto } from './dto/update-user-preferences.dto';

@Controller('users')
export class UsersController {
  constructor(
    private readonly updateUserPreferencesUseCase: UpdateUserPreferencesUseCase,
  ) {}

  @Patch('preferences')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async updatePreferences(
    @CurrentUser() payload: AccessTokenPayload,
    @Body() dto: UpdateUserPreferencesDto,
  ): Promise<{ user: UserResponseDto }> {
    try {
      const updatedUser = await this.updateUserPreferencesUseCase.execute(
        payload.sub,
        {
          temperatureUnit: dto.temperatureUnit,
          language: dto.language,
          theme: dto.theme,
        },
      );

      return { user: toUserResponse(updatedUser) };
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        throw new UnauthorizedException('User not found');
      }
      throw error;
    }
  }
}

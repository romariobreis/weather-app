import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AddFavoriteLocationUseCase } from '../../../application/use-cases/add-favorite-location.use-case';
import { ListFavoriteLocationsUseCase } from '../../../application/use-cases/list-favorite-locations.use-case';
import { RemoveFavoriteLocationUseCase } from '../../../application/use-cases/remove-favorite-location.use-case';
import { ReorderFavoriteLocationsUseCase } from '../../../application/use-cases/reorder-favorite-locations.use-case';
import { FavoriteLocation } from '../../../domain/entities/favorite-location.entity';
import {
  FavoriteAlreadyExistsError,
  FavoriteLimitReachedError,
  FavoriteLocationTargetNotFoundError,
  FavoriteNotFoundError,
  InvalidFavoriteOrderError,
} from '../../../domain/errors/favorite.errors';
import { AccessTokenPayload } from '../../../domain/ports/token-service.port';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { LocationResponseDto } from '../weather/weather.controller';
import { AddFavoriteDto } from './dto/add-favorite.dto';
import { ReorderFavoritesDto } from './dto/reorder-favorites.dto';

export interface FavoriteLocationResponseDto {
  id: string;
  locationId: string;
  position: number;
  createdAt: string;
  location: LocationResponseDto;
}

function toFavoriteResponseDto(
  favorite: FavoriteLocation,
): FavoriteLocationResponseDto {
  return {
    id: favorite.id,
    locationId: favorite.locationId,
    position: favorite.position,
    createdAt: favorite.createdAt.toISOString(),
    location: {
      id: favorite.location.id,
      latKey: favorite.location.latKey,
      lonKey: favorite.location.lonKey,
      lat: favorite.location.lat,
      lon: favorite.location.lon,
      name: favorite.location.name,
      state: favorite.location.state,
      country: favorite.location.country,
    },
  };
}

@Controller('favorites')
@UseGuards(JwtAuthGuard)
export class FavoritesController {
  constructor(
    private readonly listFavoriteLocationsUseCase: ListFavoriteLocationsUseCase,
    private readonly addFavoriteLocationUseCase: AddFavoriteLocationUseCase,
    private readonly removeFavoriteLocationUseCase: RemoveFavoriteLocationUseCase,
    private readonly reorderFavoriteLocationsUseCase: ReorderFavoriteLocationsUseCase,
  ) {}

  @Get()
  async listFavorites(
    @CurrentUser() payload: AccessTokenPayload,
  ): Promise<{ favorites: FavoriteLocationResponseDto[] }> {
    const favorites = await this.listFavoriteLocationsUseCase.execute(
      payload.sub,
    );
    return {
      favorites: favorites.map(toFavoriteResponseDto),
    };
  }

  @Post()
  async addFavorite(
    @CurrentUser() payload: AccessTokenPayload,
    @Body() body: AddFavoriteDto,
  ): Promise<{ favorite: FavoriteLocationResponseDto }> {
    try {
      const favorite = await this.addFavoriteLocationUseCase.execute({
        userId: payload.sub,
        locationId: body.locationId,
      });

      return {
        favorite: toFavoriteResponseDto(favorite),
      };
    } catch (error) {
      if (error instanceof FavoriteLocationTargetNotFoundError) {
        throw new NotFoundException(error.message);
      }
      if (error instanceof FavoriteAlreadyExistsError) {
        throw new ConflictException(error.message);
      }
      if (error instanceof FavoriteLimitReachedError) {
        throw new BadRequestException({
          code: 'FAVORITE_LIMIT_REACHED',
          message: error.message,
        });
      }
      throw error;
    }
  }

  @Delete(':locationId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeFavorite(
    @CurrentUser() payload: AccessTokenPayload,
    @Param('locationId') locationId: string,
  ): Promise<void> {
    try {
      await this.removeFavoriteLocationUseCase.execute({
        userId: payload.sub,
        locationId,
      });
    } catch (error) {
      if (error instanceof FavoriteNotFoundError) {
        throw new NotFoundException(error.message);
      }
      throw error;
    }
  }

  @Patch('reorder')
  async reorderFavorites(
    @CurrentUser() payload: AccessTokenPayload,
    @Body() body: ReorderFavoritesDto,
  ): Promise<{ favorites: FavoriteLocationResponseDto[] }> {
    try {
      const favorites = await this.reorderFavoriteLocationsUseCase.execute({
        userId: payload.sub,
        orderedIds: body.orderedIds,
      });

      return {
        favorites: favorites.map(toFavoriteResponseDto),
      };
    } catch (error) {
      if (error instanceof InvalidFavoriteOrderError) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }
}

import {
  BadGatewayException,
  BadRequestException,
  Controller,
  Get,
  Query,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { GetWeatherForLocationUseCase } from '../../../application/use-cases/get-weather-for-location.use-case';
import { SearchLocationsUseCase } from '../../../application/use-cases/search-locations.use-case';
import { LocationSuggestion } from '../../../domain/entities/location.entity';
import {
  CurrentWeather,
  Forecast,
} from '../../../domain/entities/weather.types';
import { UserNotFoundError } from '../../../domain/errors/auth.errors';
import {
  InvalidCoordinatesError,
  WeatherProviderError,
} from '../../../domain/errors/weather.errors';
import { AccessTokenPayload } from '../../../domain/ports/token-service.port';
import { CurrentUser } from '../auth/current-user.decorator';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { GetWeatherDto } from './dto/get-weather.dto';
import { SearchLocationsDto } from './dto/search-locations.dto';

export interface LocationResponseDto {
  id: string;
  latKey: number;
  lonKey: number;
  lat: number;
  lon: number;
  name: string;
  state: string | null;
  country: string;
}

export interface WeatherLookupResponseDto {
  location: LocationResponseDto;
  currentWeather: CurrentWeather;
  forecast: Forecast;
}

@Controller('weather')
@UseGuards(JwtAuthGuard)
export class WeatherController {
  constructor(
    private readonly searchLocationsUseCase: SearchLocationsUseCase,
    private readonly getWeatherForLocationUseCase: GetWeatherForLocationUseCase,
  ) {}

  @Get('search')
  async searchLocations(
    @Query() query: SearchLocationsDto,
  ): Promise<{ locations: LocationSuggestion[] }> {
    try {
      const locations = await this.searchLocationsUseCase.execute(query.q);
      return { locations };
    } catch (error) {
      if (error instanceof WeatherProviderError) {
        throw new BadGatewayException(error.message);
      }
      throw error;
    }
  }

  @Get()
  async getWeather(
    @CurrentUser() payload: AccessTokenPayload,
    @Query() query: GetWeatherDto,
  ): Promise<WeatherLookupResponseDto> {
    try {
      const result = await this.getWeatherForLocationUseCase.execute({
        userId: payload.sub,
        lat: query.lat,
        lon: query.lon,
        source: query.source,
        name: query.name,
        state: query.state,
        country: query.country,
      });

      return {
        location: {
          id: result.location.id,
          latKey: result.location.latKey,
          lonKey: result.location.lonKey,
          lat: result.location.lat,
          lon: result.location.lon,
          name: result.location.name,
          state: result.location.state,
          country: result.location.country,
        },
        currentWeather: result.currentWeather,
        forecast: result.forecast,
      };
    } catch (error) {
      if (error instanceof UserNotFoundError) {
        throw new UnauthorizedException('User not found');
      }
      if (error instanceof InvalidCoordinatesError) {
        throw new BadRequestException(error.message);
      }
      if (error instanceof WeatherProviderError) {
        throw new BadGatewayException(error.message);
      }
      throw error;
    }
  }
}

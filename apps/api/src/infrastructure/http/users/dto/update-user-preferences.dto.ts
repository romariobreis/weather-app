import { IsIn, IsOptional } from 'class-validator';
import {
  LANGUAGES,
  Language,
  TEMPERATURE_UNITS,
  TemperatureUnit,
  THEMES,
  Theme,
} from '../../../../domain/entities/user.entity';

export class UpdateUserPreferencesDto {
  @IsOptional()
  @IsIn(TEMPERATURE_UNITS)
  temperatureUnit?: TemperatureUnit;

  @IsOptional()
  @IsIn(LANGUAGES)
  language?: Language;

  @IsOptional()
  @IsIn(THEMES)
  theme?: Theme;
}

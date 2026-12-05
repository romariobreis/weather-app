import {
  Language,
  TemperatureUnit,
  Theme,
  User,
} from '../../../domain/entities/user.entity';

export interface UserResponseDto {
  id: string;
  name: string;
  email: string;
  temperatureUnit: TemperatureUnit;
  language: Language;
  theme: Theme;
  createdAt: string;
}

export function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    temperatureUnit: user.temperatureUnit,
    language: user.language,
    theme: user.theme,
    createdAt: user.createdAt.toISOString(),
  };
}

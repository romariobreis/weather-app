import { Location } from '../../../domain/entities/location.entity';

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

export function toLocationResponse(location: Location): LocationResponseDto {
  return {
    id: location.id,
    latKey: location.latKey,
    lonKey: location.lonKey,
    lat: location.lat,
    lon: location.lon,
    name: location.name,
    state: location.state,
    country: location.country,
  };
}

import { Location } from '../entities/location.entity';

export const LOCATION_REPOSITORY_PORT = Symbol('LOCATION_REPOSITORY_PORT');

export interface UpsertLocationInput {
  latKey: number;
  lonKey: number;
  lat: number;
  lon: number;
  name: string;
  state: string | null;
  country: string;
}

export interface LocationRepository {
  findById(id: string): Promise<Location | null>;
  findByKey(latKey: number, lonKey: number): Promise<Location | null>;
  upsert(input: UpsertLocationInput): Promise<Location>;
}

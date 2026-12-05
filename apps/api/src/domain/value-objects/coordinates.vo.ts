import { InvalidCoordinatesError } from '../errors/weather.errors';

function roundToTwoDecimals(value: number): number {
  const rounded = Math.round(value * 100) / 100;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export class Coordinates {
  readonly lat: number;
  readonly lon: number;
  readonly latKey: number;
  readonly lonKey: number;

  private constructor(lat: number, lon: number) {
    this.lat = lat;
    this.lon = lon;
    this.latKey = roundToTwoDecimals(lat);
    this.lonKey = roundToTwoDecimals(lon);
  }

  static create(lat: number, lon: number): Coordinates {
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      throw new InvalidCoordinatesError(
        'Latitude must be a finite number between -90 and 90',
      );
    }

    if (!Number.isFinite(lon) || lon < -180 || lon > 180) {
      throw new InvalidCoordinatesError(
        'Longitude must be a finite number between -180 and 180',
      );
    }

    return new Coordinates(lat, lon);
  }
}

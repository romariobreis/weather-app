export interface LocationProps {
  id: string;
  latKey: number;
  lonKey: number;
  lat: number;
  lon: number;
  name: string;
  state: string | null;
  country: string;
  createdAt: Date;
}

export class Location {
  readonly id: string;
  readonly latKey: number;
  readonly lonKey: number;
  readonly lat: number;
  readonly lon: number;
  readonly name: string;
  readonly state: string | null;
  readonly country: string;
  readonly createdAt: Date;

  constructor(props: LocationProps) {
    this.id = props.id;
    this.latKey = props.latKey;
    this.lonKey = props.lonKey;
    this.lat = props.lat;
    this.lon = props.lon;
    this.name = props.name;
    this.state = props.state;
    this.country = props.country;
    this.createdAt = props.createdAt;
  }
}

export interface LocationSuggestion {
  name: string;
  state: string | null;
  country: string;
  lat: number;
  lon: number;
  latKey: number;
  lonKey: number;
}

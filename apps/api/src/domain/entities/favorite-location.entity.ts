import { Location } from './location.entity';

export interface FavoriteLocationProps {
  id: string;
  userId: string;
  locationId: string;
  position: number;
  createdAt: Date;
  location: Location;
}

export class FavoriteLocation {
  readonly id: string;
  readonly userId: string;
  readonly locationId: string;
  readonly position: number;
  readonly createdAt: Date;
  readonly location: Location;

  constructor(props: FavoriteLocationProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.locationId = props.locationId;
    this.position = props.position;
    this.createdAt = props.createdAt;
    this.location = props.location;
  }

  isPrimary(): boolean {
    return this.position === 0;
  }
}

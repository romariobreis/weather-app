import { Location } from './location.entity';

export const MAX_RECENT_SEARCH_ENTRIES = 10;

export interface SearchEntryProps {
  id: string;
  userId: string;
  locationId: string;
  location: Location;
  searchedAt: Date;
}

export class SearchEntry {
  readonly id: string;
  readonly userId: string;
  readonly locationId: string;
  readonly location: Location;
  readonly searchedAt: Date;

  constructor(props: SearchEntryProps) {
    this.id = props.id;
    this.userId = props.userId;
    this.locationId = props.locationId;
    this.location = props.location;
    this.searchedAt = props.searchedAt;
  }
}

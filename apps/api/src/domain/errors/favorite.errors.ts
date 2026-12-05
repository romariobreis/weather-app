import { MAX_FAVORITE_LOCATIONS } from '../policies/favorite-location.policy';

export class FavoriteLimitReachedError extends Error {
  constructor() {
    super(
      `Maximum limit of ${MAX_FAVORITE_LOCATIONS} favorite locations reached`,
    );
    this.name = 'FavoriteLimitReachedError';
  }
}

export class FavoriteAlreadyExistsError extends Error {
  constructor() {
    super('Location is already pinned as a favorite');
    this.name = 'FavoriteAlreadyExistsError';
  }
}

export class FavoriteNotFoundError extends Error {
  constructor() {
    super('Favorite location not found');
    this.name = 'FavoriteNotFoundError';
  }
}

export class FavoriteLocationTargetNotFoundError extends Error {
  constructor() {
    super('Target location not found');
    this.name = 'FavoriteLocationTargetNotFoundError';
  }
}

export class InvalidFavoriteOrderError extends Error {
  constructor(message = 'Invalid favorite location order') {
    super(message);
    this.name = 'InvalidFavoriteOrderError';
  }
}

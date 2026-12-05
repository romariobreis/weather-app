export class SearchEntryNotFoundError extends Error {
  constructor(message = 'Search entry not found') {
    super(message);
    this.name = 'SearchEntryNotFoundError';
  }
}

import { LocationSuggestion } from '../../domain/entities/location.entity';
import { WeatherProvider } from '../../domain/ports/weather-provider.port';
import { Coordinates } from '../../domain/value-objects/coordinates.vo';

export class SearchLocationsUseCase {
  constructor(private readonly weatherProvider: WeatherProvider) {}

  async execute(query: string): Promise<LocationSuggestion[]> {
    const trimmed = query.trim();
    if (!trimmed) {
      return [];
    }

    const results = await this.weatherProvider.searchLocations(trimmed);
    const seen = new Set<string>();
    const suggestions: LocationSuggestion[] = [];

    for (const item of results) {
      const coords = Coordinates.create(item.lat, item.lon);
      const dedupeKey = `${coords.latKey}:${coords.lonKey}:${item.name.toLowerCase()}:${(item.state ?? '').toLowerCase()}:${item.country.toLowerCase()}`;
      if (seen.has(dedupeKey)) {
        continue;
      }
      seen.add(dedupeKey);

      suggestions.push({
        name: item.name,
        state: item.state,
        country: item.country,
        lat: coords.lat,
        lon: coords.lon,
        latKey: coords.latKey,
        lonKey: coords.lonKey,
      });
    }

    return suggestions;
  }
}

import type { Locale } from './constants';

export interface WeatherDictionary {
  searchPlaceholder: string;
  searchAriaLabel: string;
  searching: string;
  noResults: string;
  searchError: string;
  useMyLocation: string;
  locating: string;
  geolocationUnsupported: string;
  geolocationPermissionDenied: string;
  geolocationUnavailable: string;
  geolocationTimeout: string;
  loadingWeather: string;
  weatherLoadError: string;
  emptyTitle: string;
  emptyDescription: string;
  emptyHint: string;
  currentWeatherTitle: string;
  feelsLike: string;
  humidity: string;
  wind: string;
  pressure: string;
  minMax: string;
  clouds: string;
  forecastTitle: string;
  forecastSubtitle: string;
  intervalsTitle: string;
  precipitation: string;
  showDetails: string;
  hideDetails: string;
  favoritesTitle: string;
  favoritesSubtitle: string;
  favoritesEmpty: string;
  loadingFavorites: string;
  primaryBadge: string;
  pinFavorite: string;
  unpinFavorite: string;
  pinningFavorite: string;
  unpinningFavorite: string;
  makePrimary: string;
  moveUp: string;
  moveDown: string;
  removeFavorite: string;
  favoriteLimitReached: string;
  favoritesLoadError: string;
  favoriteActionError: string;
  favoriteReorderError: string;
  clearSearch: string;
  searchShortcutHint: string;
  resultsCountLabel: string;
  retry: string;
  dismiss: string;
  searchLocationCta: string;
  localTimeLabel: string;
  updatedAtLabel: string;
  undo: string;
  favoriteRemovedToast: string;
  favoriteRestoredError: string;
  weatherErrorTitle: string;
}

const ptBR: WeatherDictionary = {
  searchPlaceholder: 'Buscar local (ex.: São Paulo, Lisboa, Tóquio)...',
  searchAriaLabel: 'Buscar localização',
  searching: 'Buscando locais...',
  noResults: 'Nenhum local encontrado para esta busca.',
  searchError: 'Não foi possível buscar locais. Tente novamente.',
  useMyLocation: 'Usar minha localização',
  locating: 'Localizando...',
  geolocationUnsupported:
    'Seu navegador não suporta geolocalização. Use a barra de busca acima.',
  geolocationPermissionDenied:
    'Permissão de localização negada. Você pode buscar seu local manualmente acima.',
  geolocationUnavailable:
    'Não foi possível obter sua localização atual. Tente buscar pelo nome do local.',
  geolocationTimeout:
    'Tempo esgotado ao obter sua localização. Tente novamente ou busque manualmente.',
  loadingWeather: 'Carregando condições atuais e previsão...',
  weatherLoadError:
    'Não foi possível carregar os dados meteorológicos. Tente novamente em instantes.',
  emptyTitle: 'Escolha um local para ver o clima',
  emptyDescription:
    'Pesquise qualquer local na barra acima ou use a geolocalização do navegador para consultar as condições atuais e a previsão de 5 dias.',
  emptyHint:
    'As temperaturas e descrições respeitam suas preferências de unidade (°C/°F) e idioma.',
  currentWeatherTitle: 'Clima atual',
  feelsLike: 'Sensação',
  humidity: 'Umidade',
  wind: 'Vento',
  pressure: 'Pressão',
  minMax: 'Mín / Máx',
  clouds: 'Nuvens',
  forecastTitle: 'Previsão de 5 dias',
  forecastSubtitle: 'Selecione um dia para ver os intervalos de 3 horas',
  intervalsTitle: 'Detalhes de 3 em 3 horas',
  precipitation: 'Chuva',
  showDetails: 'Ver intervalos',
  hideDetails: 'Ocultar intervalos',
  favoritesTitle: 'Locais favoritos',
  favoritesSubtitle: 'O local principal carrega automaticamente ao entrar.',
  favoritesEmpty:
    'Nenhum local favorito salvo ainda. Busque um local ou use sua localização e fixe nos favoritos.',
  loadingFavorites: 'Carregando favoritos...',
  primaryBadge: 'Principal',
  pinFavorite: 'Fixar favorito',
  unpinFavorite: 'Remover favorito',
  pinningFavorite: 'Fixando...',
  unpinningFavorite: 'Removendo...',
  makePrimary: 'Tornar principal',
  moveUp: 'Mover para cima',
  moveDown: 'Mover para baixo',
  removeFavorite: 'Remover dos favoritos',
  favoriteLimitReached:
    'Limite máximo de 20 locais favoritos atingido. Remova um favorito antes de adicionar outro.',
  favoritesLoadError: 'Não foi possível carregar seus locais favoritos.',
  favoriteActionError: 'Não foi possível atualizar seus favoritos.',
  favoriteReorderError: 'Não foi possível reordenar seus favoritos.',
  clearSearch: 'Limpar busca',
  searchShortcutHint: 'Pressione / para buscar',
  resultsCountLabel: 'locais encontrados',
  retry: 'Tentar novamente',
  dismiss: 'Fechar',
  searchLocationCta: 'Buscar um local',
  localTimeLabel: 'Hora local',
  updatedAtLabel: 'Atualizado às',
  undo: 'Desfazer',
  favoriteRemovedToast: 'Favorito removido.',
  favoriteRestoredError: 'Não foi possível restaurar o favorito.',
  weatherErrorTitle: 'Não foi possível carregar o clima',
};

const en: WeatherDictionary = {
  searchPlaceholder: 'Search location (e.g. São Paulo, Lisbon, Tokyo)...',
  searchAriaLabel: 'Search location',
  searching: 'Searching locations...',
  noResults: 'No locations found for this query.',
  searchError: 'Could not search locations. Please try again.',
  useMyLocation: 'Use my location',
  locating: 'Locating...',
  geolocationUnsupported:
    'Your browser does not support geolocation. Use the search bar above.',
  geolocationPermissionDenied:
    'Location permission was denied. You can search for your location manually above.',
  geolocationUnavailable:
    'Could not determine your current location. Try searching by location name.',
  geolocationTimeout:
    'Location request timed out. Please try again or search manually.',
  loadingWeather: 'Loading current conditions and forecast...',
  weatherLoadError:
    'Could not load weather data right now. Please try again in a moment.',
  emptyTitle: 'Choose a location to view weather',
  emptyDescription:
    'Search for any location in the bar above or use your browser location to view current conditions and the 5-day forecast.',
  emptyHint:
    'Temperatures and weather descriptions automatically match your °C/°F and language preferences.',
  currentWeatherTitle: 'Current weather',
  feelsLike: 'Feels like',
  humidity: 'Humidity',
  wind: 'Wind',
  pressure: 'Pressure',
  minMax: 'Low / High',
  clouds: 'Clouds',
  forecastTitle: '5-day forecast',
  forecastSubtitle: 'Select a day to inspect 3-hour intervals',
  intervalsTitle: '3-hour breakdown',
  precipitation: 'Precip.',
  showDetails: 'Show intervals',
  hideDetails: 'Hide intervals',
  favoritesTitle: 'Favorite locations',
  favoritesSubtitle: 'Your primary location loads automatically on sign-in.',
  favoritesEmpty:
    'No favorite locations pinned yet. Search for a location or use your location and pin it here.',
  loadingFavorites: 'Loading favorites...',
  primaryBadge: 'Primary',
  pinFavorite: 'Pin favorite',
  unpinFavorite: 'Unpin favorite',
  pinningFavorite: 'Pinning...',
  unpinningFavorite: 'Removing...',
  makePrimary: 'Make primary',
  moveUp: 'Move up',
  moveDown: 'Move down',
  removeFavorite: 'Remove favorite',
  favoriteLimitReached:
    'You reached the maximum limit of 20 favorite locations. Remove one before pinning another.',
  favoritesLoadError: 'Could not load your favorite locations.',
  favoriteActionError: 'Could not update your favorite locations.',
  favoriteReorderError: 'Could not reorder your favorite locations.',
  clearSearch: 'Clear search',
  searchShortcutHint: 'Press / to search',
  resultsCountLabel: 'locations found',
  retry: 'Try again',
  dismiss: 'Dismiss',
  searchLocationCta: 'Search a location',
  localTimeLabel: 'Local time',
  updatedAtLabel: 'Updated at',
  undo: 'Undo',
  favoriteRemovedToast: 'Favorite removed.',
  favoriteRestoredError: 'Could not restore favorite.',
  weatherErrorTitle: 'Could not load weather',
};

export function getWeatherDictionary(locale: Locale): WeatherDictionary {
  return locale === 'en' ? en : ptBR;
}

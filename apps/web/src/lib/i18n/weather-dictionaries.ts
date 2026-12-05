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
}

const ptBR: WeatherDictionary = {
  searchPlaceholder: 'Buscar cidade (ex.: São Paulo, Lisboa, Tóquio)...',
  searchAriaLabel: 'Buscar localização',
  searching: 'Buscando locais...',
  noResults: 'Nenhum local encontrado para esta busca.',
  searchError: 'Não foi possível buscar locais. Tente novamente.',
  useMyLocation: 'Usar minha localização',
  locating: 'Localizando...',
  geolocationUnsupported:
    'Seu navegador não suporta geolocalização. Use a barra de busca acima.',
  geolocationPermissionDenied:
    'Permissão de localização negada. Você pode buscar sua cidade manualmente acima.',
  geolocationUnavailable:
    'Não foi possível obter sua localização atual. Tente buscar por nome da cidade.',
  geolocationTimeout:
    'Tempo esgotado ao obter sua localização. Tente novamente ou busque manualmente.',
  loadingWeather: 'Carregando condições atuais e previsão...',
  weatherLoadError:
    'Não foi possível carregar os dados meteorológicos. Tente novamente em instantes.',
  emptyTitle: 'Escolha um local para ver o clima',
  emptyDescription:
    'Pesquise qualquer cidade na barra acima ou use a geolocalização do navegador para consultar as condições atuais e a previsão de 5 dias.',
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
};

const en: WeatherDictionary = {
  searchPlaceholder: 'Search city (e.g., London, São Paulo, Tokyo)...',
  searchAriaLabel: 'Search location',
  searching: 'Searching locations...',
  noResults: 'No locations found for this query.',
  searchError: 'Could not search locations. Please try again.',
  useMyLocation: 'Use my location',
  locating: 'Locating...',
  geolocationUnsupported:
    'Your browser does not support geolocation. Use the search bar above.',
  geolocationPermissionDenied:
    'Location permission was denied. You can search for your city manually above.',
  geolocationUnavailable:
    'Could not determine your current location. Try searching by city name.',
  geolocationTimeout:
    'Location request timed out. Please try again or search manually.',
  loadingWeather: 'Loading current conditions and forecast...',
  weatherLoadError:
    'Could not load weather data right now. Please try again in a moment.',
  emptyTitle: 'Choose a location to view weather',
  emptyDescription:
    'Search for any city in the bar above or use your browser location to view current conditions and the 5-day forecast.',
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
};

export function getWeatherDictionary(locale: Locale): WeatherDictionary {
  return locale === 'en' ? en : ptBR;
}

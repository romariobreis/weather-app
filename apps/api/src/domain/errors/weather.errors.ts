export class InvalidCoordinatesError extends Error {
  constructor(message = 'Invalid geographic coordinates') {
    super(message);
    this.name = 'InvalidCoordinatesError';
  }
}

export class WeatherProviderError extends Error {
  constructor(message = 'Weather provider request failed') {
    super(message);
    this.name = 'WeatherProviderError';
  }
}

export const LANGUAGE_COOKIE_NAME = 'weather_lang';

export const SUPPORTED_LOCALES = ['pt-BR', 'en'] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'pt-BR';

export function normalizeLocale(value: string | undefined): Locale {
  if (value === 'en') {
    return 'en';
  }
  return DEFAULT_LOCALE;
}

import { LANGUAGE_COOKIE_NAME, type Locale } from '@/lib/i18n/constants';

export const THEME_COOKIE_NAME = 'weather_theme';

export type ThemeMode = 'dark' | 'light';
export type TemperatureUnit = 'CELSIUS' | 'FAHRENHEIT';
export type UserLanguage = 'PT_BR' | 'EN';
export type UserTheme = 'DARK' | 'LIGHT';

export function normalizeTheme(value: string | undefined): ThemeMode {
  if (value === 'light') {
    return 'light';
  }
  return 'dark';
}

export function userLanguageToLocale(language: UserLanguage): Locale {
  return language === 'EN' ? 'en' : 'pt-BR';
}

export function localeToUserLanguage(locale: Locale): UserLanguage {
  return locale === 'en' ? 'EN' : 'PT_BR';
}

export function userThemeToMode(theme: UserTheme): ThemeMode {
  return theme === 'LIGHT' ? 'light' : 'dark';
}

export function syncLanguageCookie(locale: Locale): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.cookie = `${LANGUAGE_COOKIE_NAME}=${encodeURIComponent(locale)}; path=/; max-age=31536000; SameSite=Lax`;
  document.documentElement.lang = locale;
}

export function applyThemePreference(theme: UserTheme): void {
  if (typeof document === 'undefined') {
    return;
  }
  const mode = userThemeToMode(theme);
  const root = document.documentElement;
  root.classList.toggle('dark', mode === 'dark');
  root.classList.toggle('light', mode === 'light');
  root.dataset.theme = mode;
  document.cookie = `${THEME_COOKIE_NAME}=${encodeURIComponent(mode)}; path=/; max-age=31536000; SameSite=Lax`;
}

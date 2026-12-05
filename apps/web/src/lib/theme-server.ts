import { cookies } from 'next/headers';
import {
  normalizeTheme,
  THEME_COOKIE_NAME,
  type ThemeMode,
} from './preferences';

export async function getRequestTheme(): Promise<ThemeMode> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(THEME_COOKIE_NAME)?.value;
  return normalizeTheme(raw);
}

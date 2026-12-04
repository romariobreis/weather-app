import { cookies } from 'next/headers';
import {
  LANGUAGE_COOKIE_NAME,
  normalizeLocale,
  type Locale,
} from './constants';

export async function getRequestLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(LANGUAGE_COOKIE_NAME)?.value;
  return normalizeLocale(raw);
}

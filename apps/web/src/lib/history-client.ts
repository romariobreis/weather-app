import { fetchWithRefresh } from './api-client';
import type { ApiResult } from './auth-client';
import type { WeatherLocation } from './weather-client';

export interface SearchEntryItem {
  id: string;
  searchedAt: string;
  location: WeatherLocation;
}

export async function fetchSearchHistory(
  signal?: AbortSignal,
): Promise<ApiResult<{ entries: SearchEntryItem[] }>> {
  const response = await fetchWithRefresh('/api/history', {
    method: 'GET',
    signal,
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { entries: SearchEntryItem[] };
  return { ok: true, status: response.status, data };
}

export async function deleteSearchEntry(
  entryId: string,
): Promise<ApiResult<{ deleted: true }>> {
  const response = await fetchWithRefresh(
    `/api/history/${encodeURIComponent(entryId)}`,
    {
      method: 'DELETE',
    },
  );

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { deleted: true };
  return { ok: true, status: response.status, data };
}

export async function clearSearchHistory(): Promise<
  ApiResult<{ cleared: true }>
> {
  const response = await fetchWithRefresh('/api/history', {
    method: 'DELETE',
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { cleared: true };
  return { ok: true, status: response.status, data };
}

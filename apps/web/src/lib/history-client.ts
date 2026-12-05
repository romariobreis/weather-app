import type { ApiResult } from './auth-client';
import type { WeatherLocation } from './weather-client';

export interface SearchEntryItem {
  id: string;
  searchedAt: string;
  location: WeatherLocation;
}

async function requestWithRefresh(
  url: string,
  init: RequestInit,
): Promise<Response> {
  const send = () =>
    fetch(url, {
      ...init,
      credentials: 'include',
      cache: 'no-store',
    });

  let response = await send();
  if (response.status === 401) {
    const refreshResponse = await fetch('/api/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      signal: init.signal,
    });
    if (refreshResponse.ok) {
      response = await send();
    }
  }
  return response;
}

export async function fetchSearchHistory(
  signal?: AbortSignal,
): Promise<ApiResult<{ entries: SearchEntryItem[] }>> {
  const response = await requestWithRefresh('/api/history', {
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
  const response = await requestWithRefresh(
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
  const response = await requestWithRefresh('/api/history', {
    method: 'DELETE',
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { cleared: true };
  return { ok: true, status: response.status, data };
}

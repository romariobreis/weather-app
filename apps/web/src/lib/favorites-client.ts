import type { ApiResult } from './auth-client';
import type { WeatherLocation } from './weather-client';

export const MAX_FAVORITE_LOCATIONS = 20;

export interface FavoriteLocationItem {
  id: string;
  locationId: string;
  position: number;
  createdAt: string;
  location: WeatherLocation;
}

export interface FavoriteApiResult<T> extends ApiResult<T> {
  code?: string;
  message?: string;
}

async function fetchWithRefresh(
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
    });
    if (refreshResponse.ok) {
      response = await send();
    }
  }
  return response;
}

async function parseErrorBody(
  response: Response,
): Promise<{ code?: string; message?: string }> {
  try {
    const body = (await response.json()) as {
      code?: unknown;
      message?: unknown;
    };
    const code = typeof body.code === 'string' ? body.code : undefined;
    const message =
      typeof body.message === 'string'
        ? body.message
        : Array.isArray(body.message)
          ? body.message.join(', ')
          : undefined;
    return { code, message };
  } catch {
    return {};
  }
}

export async function fetchFavoriteLocations(): Promise<
  FavoriteApiResult<{ favorites: FavoriteLocationItem[] }>
> {
  const response = await fetchWithRefresh('/api/favorites', {
    method: 'GET',
  });

  if (!response.ok) {
    const err = await parseErrorBody(response);
    return {
      ok: false,
      status: response.status,
      code: err.code,
      message: err.message,
    };
  }

  const data = (await response.json()) as {
    favorites: FavoriteLocationItem[];
  };
  return { ok: true, status: response.status, data };
}

export async function addFavoriteLocation(
  locationId: string,
): Promise<FavoriteApiResult<{ favorite: FavoriteLocationItem }>> {
  const response = await fetchWithRefresh('/api/favorites', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ locationId }),
  });

  if (!response.ok) {
    const err = await parseErrorBody(response);
    return {
      ok: false,
      status: response.status,
      code: err.code,
      message: err.message,
    };
  }

  const data = (await response.json()) as { favorite: FavoriteLocationItem };
  return { ok: true, status: response.status, data };
}

export async function removeFavoriteLocation(
  locationId: string,
): Promise<FavoriteApiResult<void>> {
  const response = await fetchWithRefresh(
    `/api/favorites/${encodeURIComponent(locationId)}`,
    {
      method: 'DELETE',
    },
  );

  if (!response.ok) {
    const err = await parseErrorBody(response);
    return {
      ok: false,
      status: response.status,
      code: err.code,
      message: err.message,
    };
  }

  return { ok: true, status: response.status };
}

export async function reorderFavoriteLocations(
  orderedIds: string[],
): Promise<FavoriteApiResult<{ favorites: FavoriteLocationItem[] }>> {
  const response = await fetchWithRefresh('/api/favorites/reorder', {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ orderedIds }),
  });

  if (!response.ok) {
    const err = await parseErrorBody(response);
    return {
      ok: false,
      status: response.status,
      code: err.code,
      message: err.message,
    };
  }

  const data = (await response.json()) as {
    favorites: FavoriteLocationItem[];
  };
  return { ok: true, status: response.status, data };
}

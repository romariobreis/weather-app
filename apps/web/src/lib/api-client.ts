type SessionExpiredListener = () => void;

const sessionExpiredListeners = new Set<SessionExpiredListener>();

export function onSessionExpired(
  listener: SessionExpiredListener,
): () => void {
  sessionExpiredListeners.add(listener);
  return () => {
    sessionExpiredListeners.delete(listener);
  };
}

function notifySessionExpired(): void {
  for (const listener of sessionExpiredListeners) {
    listener();
  }
}

export async function fetchWithRefresh(
  url: string,
  init: RequestInit = {},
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
    if (response.status === 401) {
      notifySessionExpired();
    }
  }

  return response;
}

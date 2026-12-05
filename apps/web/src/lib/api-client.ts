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
  }

  return response;
}

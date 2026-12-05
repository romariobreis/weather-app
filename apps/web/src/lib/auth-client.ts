export interface AuthUser {
  id: string;
  name: string;
  email: string;
  temperatureUnit: 'CELSIUS' | 'FAHRENHEIT';
  language: 'PT_BR' | 'EN';
  theme: 'DARK' | 'LIGHT';
  createdAt: string;
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data?: T;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<ApiResult<{ user: AuthUser }>> {
  const response = await fetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { user: AuthUser };
  return { ok: true, status: response.status, data };
}

export async function loginUser(input: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<ApiResult<{ user: AuthUser }>> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { user: AuthUser };
  return { ok: true, status: response.status, data };
}

export async function logoutUser(): Promise<void> {
  await fetch('/api/auth/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function requestPasswordReset(input: {
  email: string;
}): Promise<ApiResult<{ message: string }>> {
  const response = await fetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { message: string };
  return { ok: true, status: response.status, data };
}

export async function resetPassword(input: {
  token: string;
  password: string;
}): Promise<ApiResult<{ message: string }>> {
  const response = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    return { ok: false, status: response.status };
  }

  const data = (await response.json()) as { message: string };
  return { ok: true, status: response.status, data };
}

export async function fetchCurrentUserWithRefresh(): Promise<AuthUser | null> {
  const meResponse = await fetch('/api/auth/me', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });

  if (meResponse.ok) {
    const data = (await meResponse.json()) as { user: AuthUser };
    return data.user;
  }

  if (meResponse.status !== 401) {
    return null;
  }

  const refreshResponse = await fetch('/api/auth/refresh', {
    method: 'POST',
    credentials: 'include',
  });

  if (!refreshResponse.ok) {
    return null;
  }

  const retryMeResponse = await fetch('/api/auth/me', {
    method: 'GET',
    credentials: 'include',
    cache: 'no-store',
  });

  if (!retryMeResponse.ok) {
    return null;
  }

  const data = (await retryMeResponse.json()) as { user: AuthUser };
  return data.user;
}

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, body: unknown, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.body = body;
  }
}

export function readCsrfCookie(cookie: string) {
  const value = cookie.split(';').map(part => part.trim()).find(part => part.startsWith('csrftoken='));
  return value ? decodeURIComponent(value.slice('csrftoken='.length)) : undefined;
}

export function createApiClient(
  baseUrl: string,
  getCookie = () => (typeof document !== 'undefined' ? document.cookie : ''),
) {
  return async function request<T>(path: `/${string}`, init: RequestInit = {}): Promise<T> {
    const method = (init.method ?? 'GET').toUpperCase();
    const headers = new Headers(init.headers);
    headers.set('Accept', 'application/json');
    if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
      const token = readCsrfCookie(getCookie());
      if (token) headers.set('X-CSRFToken', token);
    }
    const response = await fetch(`${baseUrl.replace(/\/+$/, '')}${path}`, { ...init, headers, credentials: 'include' });
    const json = response.headers.get('content-type')?.includes('application/json');
    const body: unknown = json ? await response.json().catch(() => undefined) : undefined;
    if (!response.ok) {
      const detail = body && typeof body === 'object' && 'detail' in body ? body.detail : undefined;
      throw new ApiError(response.status, body, typeof detail === 'string' ? detail : `Request failed (${response.status}).`);
    }
    if (body === undefined && response.status !== 204) throw new ApiError(response.status, body, 'Expected a JSON response.');
    return body as T;
  };
}

export const api = createApiClient(import.meta.env?.VITE_API_BASE_URL || '/api');

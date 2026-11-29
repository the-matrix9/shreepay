/**
 * The ONLY network client in the app. It talks to the ShreePay backend (VITE_API_URL) and nothing else:
 * the upstream payment API is never referenced from the browser.
 *
 * Auth model: an HttpOnly session cookie (invisible to JS) PLUS a short-lived access token that the server
 * hands out for 2 minutes. The token is kept only in this module's memory (never localStorage/cookies),
 * sent as X-SP-Token on every call outside /auth, and refreshed lazily when it is about to expire.
 */
export const API_URL: string = (import.meta.env.VITE_API_URL ?? 'http://localhost:4000').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string, public details?: { field: string; message: string }[]) {
    super(message);
  }
}

/* ---------- 2-minute access token (memory only) ---------- */
let accessToken: string | null = null;
let accessTokenExpiresAt = 0; // ms epoch, already shortened by a safety margin
let refreshing: Promise<string | null> | null = null;

/** Call on login / logout / account switch so a previous session's token is never reused. */
export function clearAccessToken() {
  accessToken = null;
  accessTokenExpiresAt = 0;
  refreshing = null;
}

function refreshAccessToken(): Promise<string | null> {
  if (refreshing) return refreshing; // one refresh at a time, shared by parallel requests
  const p = (async () => {
    try {
      const res = await fetch(API_URL + '/auth/token', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: '{}' });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || typeof json.data?.token !== 'string') {
        clearAccessToken();
        return null;
      }
      accessToken = json.data.token as string;
      accessTokenExpiresAt = Date.now() + Math.max(5, Number(json.data.expiresIn ?? 120) - 15) * 1000;
      return accessToken;
    } catch {
      return null;
    } finally {
      refreshing = null;
    }
  })();
  refreshing = p;
  return p;
}

async function currentToken(): Promise<string | null> {
  if (accessToken && Date.now() < accessTokenExpiresAt) return accessToken;
  return refreshAccessToken();
}

type Opts = { method?: 'GET' | 'POST' | 'PUT' | 'DELETE'; body?: unknown; query?: Record<string, string | number | undefined | null> };

export async function api<T = unknown>(path: string, { method = 'GET', body, query }: Opts = {}): Promise<T> {
  const qs = query
    ? '?' + new URLSearchParams(Object.entries(query).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => [k, String(v)])).toString()
    : '';
  const url = API_URL + path + (qs === '?' ? '' : qs);
  const needsToken = !path.startsWith('/auth/');

  const send = async () => {
    const headers: Record<string, string> = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (needsToken) {
      const t = await currentToken();
      if (t) headers['X-SP-Token'] = t;
    }
    try {
      return await fetch(url, {
        method,
        credentials: 'include', // HttpOnly session cookie
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
    } catch {
      throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the server. Check your connection.');
    }
  };

  let res = await send();
  let json = await res.json().catch(() => null);

  // Token expired between refreshes (or clock drift): fetch a new one and retry exactly once.
  if (res.status === 401 && needsToken && ['ACCESS_TOKEN_EXPIRED', 'ACCESS_TOKEN_INVALID', 'ACCESS_TOKEN_MISSING'].includes(json?.error?.code)) {
    clearAccessToken();
    res = await send();
    json = await res.json().catch(() => null);
  }

  if (!res.ok || !json?.success) {
    throw new ApiError(res.status, json?.error?.code ?? 'ERROR', json?.error?.message ?? 'Request failed', json?.error?.details);
  }
  return json.data as T;
}

export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }

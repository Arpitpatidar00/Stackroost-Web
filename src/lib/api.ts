import { config } from './config';
import { Routes } from '@/lib/routes';

/** A backend error envelope: `{ success: false, error: { code, message } }`. */
export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status: number
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

type Envelope<T> =
  | { success: true; data: T; meta?: PageMeta }
  | { success: false; error: { code: string; message: string } };

/** `meta` of a paginated list response. */
export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

async function request<T>(
  path: string,
  init: { method?: string; body?: unknown }
): Promise<{ data: T; meta?: PageMeta }> {
  let res: Response;
  try {
    res = await fetch(`${config.apiUrl}${path}`, {
      method: init.method ?? (init.body === undefined ? 'GET' : 'POST'),
      credentials: 'include',
      headers: init.body === undefined ? {} : { 'content-type': 'application/json' },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
  } catch {
    throw new ApiError(
      'NETWORK',
      "Couldn't reach Stackroost. Check your connection and try again.",
      0
    );
  }
  if (res.status === 204) return { data: undefined as T };
  const envelope = (await res.json().catch(() => null)) as Envelope<T> | null;
  if (!envelope)
    throw new ApiError('INTERNAL', 'Something went wrong. Please try again.', res.status);
  if (!envelope.success)
    throw new ApiError(envelope.error.code, envelope.error.message, res.status);
  return { data: envelope.data, meta: envelope.meta };
}

/**
 * Calls the Stackroost API with the session cookie. The API only accepts
 * state-changing requests from the website origin (CSRF check), which the
 * browser supplies as `Origin` automatically.
 */
export async function api<T>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
  return (await request<T>(path, init)).data;
}

/** A paginated list endpoint: the items plus `meta` (page, limit, total, pages). */
export async function apiPage<T>(path: string): Promise<{ items: T[]; meta: PageMeta }> {
  const { data, meta } = await request<T[]>(path, {});
  return {
    items: data,
    meta: meta ?? { page: 1, limit: data.length, total: data.length, pages: 1 },
  };
}

/** Google sign-in (the API redirects back to `returnTo` on this site). */
export const signInUrl = (returnTo: string) =>
  `${config.apiUrl}/v1/auth/google?returnTo=${encodeURIComponent(returnTo)}`;

/** A same-site path to come back to after sign-in; anything else falls back to /account. */
export const safeReturnTo = (raw: string | null | undefined) =>
  raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')
    ? raw.slice(0, 512)
    : Routes.Account;

/** This site's sign-in page (Google or an emailed link), coming back to `returnTo`. */
export const signInPath = (returnTo: string) =>
  `${Routes.Login}?returnTo=${encodeURIComponent(safeReturnTo(returnTo))}`;

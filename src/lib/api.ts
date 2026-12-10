import { config } from './config';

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

/**
 * Calls the Stackroost API with the session cookie. The API only accepts
 * state-changing requests from the website origin (CSRF check), which the
 * browser supplies as `Origin` automatically.
 */
export async function api<T>(
  path: string,
  init: { method?: string; body?: unknown } = {}
): Promise<T> {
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
  if (res.status === 204) return undefined as T;
  const envelope = (await res.json().catch(() => null)) as
    | { success: true; data: T }
    | { success: false; error: { code: string; message: string } }
    | null;
  if (!envelope)
    throw new ApiError('INTERNAL', 'Something went wrong. Please try again.', res.status);
  if (!envelope.success)
    throw new ApiError(envelope.error.code, envelope.error.message, res.status);
  return envelope.data;
}

/** Google sign-in (the API redirects back to `returnTo` on this site). */
export const signInUrl = (returnTo: string) =>
  `${config.apiUrl}/v1/auth/google?returnTo=${encodeURIComponent(returnTo)}`;

/** A same-site path to come back to after sign-in; anything else falls back to /account. */
export const safeReturnTo = (raw: string | null | undefined) =>
  raw && raw.startsWith('/') && !raw.startsWith('//') && !raw.includes('\\')
    ? raw.slice(0, 512)
    : '/account';

/** This site's sign-in page (Google or an emailed link), coming back to `returnTo`. */
export const signInPath = (returnTo: string) =>
  `/login?returnTo=${encodeURIComponent(safeReturnTo(returnTo))}`;

/** Pure helpers for the /api pass-through (worker/index.ts); unit-tested under Node. */

export const API_PREFIX = '/api';

export const isApiPath = (pathname: string) =>
  pathname === API_PREFIX || pathname.startsWith(`${API_PREFIX}/`);

/** /api/v1/plans?x=1 → /v1/plans?x=1 on the API Worker. */
export function apiRequestUrl(url: URL): URL {
  const out = new URL(url);
  out.pathname = url.pathname.slice(API_PREFIX.length) || '/';
  return out;
}

/**
 * The API scopes cookies to its own paths (/v1/auth/google); the browser sees
 * those under /api, so they are moved there. Path=/ (the session) stays.
 */
export function prefixCookiePath(setCookie: string): string {
  return setCookie.replace(/;\s*path=([^;]*)/i, (_match, path: string) =>
    path.trim() === '/' ? '; Path=/' : `; Path=${API_PREFIX}${path.trim()}`,
  );
}

/**
 * Website Worker. Pages are the static export in ./out, served by Workers
 * static assets without running this code; only /api/* reaches it
 * (wrangler.jsonc `run_worker_first`) and is handed to the API Worker over a
 * service binding.
 *
 * Why the website fronts the API: the API's session cookie is SameSite=Lax, so
 * it must be first-party. On *.workers.dev every subdomain is its own site, so
 * the browser has to see one origin for both. The API itself still answers on
 * its own URL for the desktop app and Paddle webhooks.
 */
import { apiRequestUrl, isApiPath, prefixCookiePath } from './api';
import { handleDownload, isDownloadRequest } from './download';

interface Fetcher {
  fetch(request: Request): Promise<Response>;
}
interface Env {
  ASSETS: Fetcher;
  API: Fetcher;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (!isApiPath(url.pathname)) return env.ASSETS.fetch(request);
    if (isDownloadRequest(request)) return handleDownload(request);

    const upstream = await env.API.fetch(new Request(apiRequestUrl(url), request));
    const cookies = upstream.headers.getSetCookie();
    if (cookies.length === 0) return upstream;
    const headers = new Headers(upstream.headers);
    headers.delete('set-cookie');
    for (const cookie of cookies) headers.append('set-cookie', prefixCookiePath(cookie));
    return new Response(upstream.body, {
      status: upstream.status,
      statusText: upstream.statusText,
      headers,
    });
  },
};

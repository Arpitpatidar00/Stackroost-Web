/**
 * GET /api/download/macos: a 302 to the latest published release's .dmg on GitHub, so the
 * Download button starts the download instead of opening the releases page.
 *
 * Resolved here (not in the browser) because GitHub's API allows 60 unauthenticated calls an
 * hour per IP. The answer is cached for CACHE_SECONDS; if the API refuses, the public release
 * pages (not rate-limited the same way) are read instead; if everything fails, the releases page.
 */

export const DOWNLOAD_PATH = '/api/download/macos';
const REPO = 'Arpitpatidar00/Stackroost';
export const RELEASES_PAGE = `https://github.com/${REPO}/releases/latest`;
const CACHE_SECONDS = 600;
const HEADERS = { 'User-Agent': 'stackroost-web', Accept: 'application/vnd.github+json' };

/** GET or HEAD of the download path. */
export const isDownloadRequest = (request: Request) =>
  new URL(request.url).pathname === DOWNLOAD_PATH &&
  (request.method === 'GET' || request.method === 'HEAD');

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

/** The first .dmg among a release's assets (GitHub API shape). */
export function dmgFromRelease(release: unknown): string | null {
  const assets = (release as { assets?: { name?: string; browser_download_url?: string }[] })
    ?.assets;
  const dmg = assets?.find((a) => a.name?.toLowerCase().endsWith('.dmg'));
  return dmg?.browser_download_url ?? null;
}

/** "…/releases/tag/v0.1.0" → "v0.1.0". */
export function tagFromLocation(location: string | null): string | null {
  const match = location && /\/releases\/tag\/([^/?#]+)/.exec(location);
  return match ? decodeURIComponent(match[1]!) : null;
}

/** The first .dmg download link in GitHub's expanded_assets HTML. */
export function dmgFromAssetsHtml(html: string): string | null {
  const match = new RegExp(`href="(/${REPO}/releases/download/[^"]+?\\.dmg)"`, 'i').exec(html);
  return match ? `https://github.com${match[1]}` : null;
}

async function viaApi(fetcher: Fetch): Promise<string | null> {
  const res = await fetcher(`https://api.github.com/repos/${REPO}/releases/latest`, {
    headers: HEADERS,
  });
  return res.ok ? dmgFromRelease(await res.json()) : null;
}

async function viaPages(fetcher: Fetch): Promise<string | null> {
  const latest = await fetcher(RELEASES_PAGE, { redirect: 'manual', headers: HEADERS });
  const tag = tagFromLocation(latest.headers.get('location'));
  if (!tag) return null;
  const assets = await fetcher(
    `https://github.com/${REPO}/releases/expanded_assets/${encodeURIComponent(tag)}`,
    { headers: { 'User-Agent': HEADERS['User-Agent'] } }
  );
  return assets.ok ? dmgFromAssetsHtml(await assets.text()) : null;
}

/** Direct .dmg URL of the latest release, or null if GitHub could not tell us. */
export async function resolveLatestDmg(fetcher: Fetch = fetch): Promise<string | null> {
  for (const source of [viaApi, viaPages]) {
    try {
      const url = await source(fetcher);
      if (url) return url;
    } catch {
      /* try the next source */
    }
  }
  return null;
}

const redirect = (location: string, maxAge: number) =>
  new Response(null, {
    status: 302,
    headers: { Location: location, 'Cache-Control': `public, max-age=${maxAge}` },
  });

/** The Cloudflare edge cache, when running there (absent under Node and on workers.dev). */
function edgeCache(): Cache | null {
  const store = (globalThis as { caches?: { default?: Cache } }).caches;
  return store?.default ?? null;
}

export async function handleDownload(request: Request): Promise<Response> {
  const cache = edgeCache();
  const key = new Request(new URL(DOWNLOAD_PATH, request.url).toString());
  const hit = await cache?.match(key).catch(() => undefined);
  if (hit) return hit;

  const dmg = await resolveLatestDmg();
  // A failure is not cached for long, so the next visitor retries soon.
  if (!dmg) return redirect(RELEASES_PAGE, 60);
  const res = redirect(dmg, CACHE_SECONDS);
  await cache?.put(key, res.clone()).catch(() => undefined);
  return res;
}

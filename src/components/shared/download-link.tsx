'use client';

import { useEffect, useState, type AnchorHTMLAttributes } from 'react';
import { config } from '@/lib/config';

const CACHE_KEY = 'stackroost:latest-dmg';

/** The latest published release's API URL, from the public repo URL (drafts and pre-releases are excluded by GitHub). */
function latestReleaseApi(): string | null {
  const match = /github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(config.repoUrl);
  return match ? `https://api.github.com/repos/${match[1]}/${match[2]}/releases/latest` : null;
}

type Release = { assets?: { name: string; browser_download_url: string }[] };

let pending: Promise<string> | null = null;

/** Direct URL of the latest release's .dmg; falls back to `config.downloadUrl` on any failure. */
function resolveLatestDmg(): Promise<string> {
  pending ??= (async () => {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) return cached;
    } catch {
      /* storage unavailable (private mode): fetch instead */
    }
    const endpoint = latestReleaseApi();
    if (!endpoint) return config.downloadUrl;
    try {
      const res = await fetch(endpoint, { headers: { Accept: 'application/vnd.github+json' } });
      if (!res.ok) return config.downloadUrl;
      const release = (await res.json()) as Release;
      const dmg = release.assets?.find((a) => a.name.toLowerCase().endsWith('.dmg'));
      if (!dmg) return config.downloadUrl;
      try {
        sessionStorage.setItem(CACHE_KEY, dmg.browser_download_url);
      } catch {
        /* not cached: fine */
      }
      return dmg.browser_download_url;
    } catch {
      return config.downloadUrl;
    }
  })();
  return pending;
}

/** A configured direct file link (NEXT_PUBLIC_DOWNLOAD_URL ending in .dmg) is used as is. */
const pinned = /\.dmg(?:[?#]|$)/i.test(config.downloadUrl);

/** The download link: starts on the releases page, then points straight at the latest .dmg. */
export function useDownloadUrl(): string {
  const [url, setUrl] = useState(config.downloadUrl);
  useEffect(() => {
    if (pinned) return;
    let live = true;
    void resolveLatestDmg().then((u) => {
      if (live) setUrl(u);
    });
    return () => {
      live = false;
    };
  }, []);
  return url;
}

/** `<a>` that downloads the latest Stackroost .dmg (works with `<Button asChild>`). */
export function DownloadLink(props: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  const href = useDownloadUrl();
  return <a {...props} href={href} />;
}

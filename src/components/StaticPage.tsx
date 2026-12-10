'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { config } from '../lib/config';
import { sameOriginHref, scrollToHash } from '../lib/router';

/**
 * Renders a static page imported from the design (src/content/*.html, our own
 * markup: no user input). Design placeholders become configured facts, or are
 * removed when the fact isn't configured, so the site never shows "[N]".
 */
function fill(html: string): string {
  const size = config.dmgSizeMb ? ` · ${config.dmgSizeMb} MB` : '';
  return html
    .replace(/Apple silicon and Intel \[CONFIRM\] · \[SIZE\] MB/g, `${config.supportedMacs}${size}`)
    .replace(/Apple silicon and Intel \[CONFIRM\]/g, config.supportedMacs)
    .replace(
      /A person replies(?:, usually)? within \[N\] working days\./g,
      config.supportDays
        ? `A person replies within ${config.supportDays} working days.`
        : 'A person replies.'
    );
}

/** `name` scopes the page's generated stylesheet (src/content/<name>.css → `.page-<name>`). */
export function StaticPage({ html, name }: { html: string; name: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    // "Download for macOS" buttons point at the latest notarized build.
    for (const a of ref.current?.querySelectorAll('a') ?? []) {
      if (/^Download( for macOS)?$/.test(a.textContent?.trim() ?? '')) a.href = config.downloadUrl;
    }
    scrollToHash();
  }, [html]);

  return (
    <div
      ref={ref}
      className={`page-${name}`}
      onClick={(e) => {
        const href = sameOriginHref(e.nativeEvent);
        if (!href) return;
        e.preventDefault();
        if (href.startsWith('#') || href === window.location.pathname + window.location.search + window.location.hash) {
          if (href.startsWith('#')) window.history.pushState(null, '', href);
          scrollToHash();
        } else {
          router.push(href);
        }
      }}
      dangerouslySetInnerHTML={{ __html: fill(html) }}
    />
  );
}

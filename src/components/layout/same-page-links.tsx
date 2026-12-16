'use client';

import { useEffect } from 'react';

/**
 * A link to the page you are already on (the footer's "Pricing" while on /pricing, the logo on
 * the home page, or a section link like /#servers while on /) scrolls cleanly in place without
 * reloading or putting a `#hash` into the address bar. Mounted once, in the root layout.
 */
export function SamePageLinks() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self')) return;
      if (link.hasAttribute('download')) return;

      const to = new URL(link.href, location.href);
      if (to.origin !== location.origin || to.pathname !== location.pathname) return;
      if (to.search !== location.search) return;

      const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
      if (!to.hash) {
        e.preventDefault();
        if (location.hash) {
          window.history.replaceState(null, '', location.pathname + location.search);
        }
        window.scrollTo({ top: 0, behavior });
        return;
      }

      const section = document.getElementById(decodeURIComponent(to.hash.slice(1)));
      if (!section) return;
      e.preventDefault();
      if (location.hash) {
        window.history.replaceState(null, '', location.pathname + location.search);
      }
      // Defer one frame so an open overlay (like RotaryNav) closes and restores body overflow first.
      requestAnimationFrame(() => section.scrollIntoView({ behavior, block: 'start' }));
    };
    // Capture: run before the Next.js link handler.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, []);

  return null;
}

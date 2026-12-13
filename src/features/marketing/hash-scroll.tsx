'use client';

import { useEffect, type ReactNode } from 'react';
import { scrollToHash } from '@/lib/router';

/** Marketing pages: smooth-scroll to `#hash` targets, on arrival and for in-page links. */
export function HashScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    scrollToHash();
  }, []);

  return (
    <div
      onClick={(e) => {
        const a = (e.target as Element).closest('a');
        const href = a?.getAttribute('href');
        if (
          !href?.startsWith('#') ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        )
          return;
        e.preventDefault();
        window.history.pushState(null, '', href);
        scrollToHash();
      }}
    >
      {children}
    </div>
  );
}

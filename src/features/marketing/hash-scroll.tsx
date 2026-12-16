'use client';

import { useEffect, type ReactNode } from 'react';
import { scrollToHash } from '@/lib/router';

/** Marketing pages: smooth-scroll to incoming `#hash` targets without keeping `#hash` in the URL. */
export function HashScroll({ children }: { children: ReactNode }) {
  useEffect(() => {
    scrollToHash();
  }, []);

  return <>{children}</>;
}

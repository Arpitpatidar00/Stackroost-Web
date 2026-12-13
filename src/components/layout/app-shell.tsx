'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useSession } from '@/lib/session';
import { Canvas } from './canvas';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';
import { SkipLink } from './skip-link';

const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/** Shared dark-theme shell (Canvas + sticky header + footer) for all non-auth pages. */
export function AppShell({ home = false, children }: { home?: boolean; children: ReactNode }) {
  const path = normalize(usePathname() || '/');
  const session = useSession();

  return (
    <Canvas home={home}>
      <SkipLink />
      <SiteHeader path={path} session={session} />
      <div id="main">{children}</div>
      <SiteFooter />
    </Canvas>
  );
}

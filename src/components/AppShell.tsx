'use client';

import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { useSession } from '../lib/session';
import { Footer } from './Footer';
import { Header } from './Header';
import { Canvas } from './Layout';

const normalize = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path);

/** Shared dark-theme shell (Canvas + sticky Header + Footer) for all non-auth pages. */
export function AppShell({ home = false, children }: { home?: boolean; children: ReactNode }) {
  const path = normalize(usePathname() || '/');
  const session = useSession();

  return (
    <Canvas home={home}>
      <a href="#main" className="sr-only skip-link">
        Skip to content
      </a>
      <Header path={path} session={session} />
      <div id="main">{children}</div>
      <Footer />
    </Canvas>
  );
}

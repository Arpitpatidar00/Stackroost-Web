'use client';

import '@fontsource/instrument-serif/400-italic.css';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SkipLink } from '@/components/layout/skip-link';
import { useSession } from '@/lib/session';
import { InkRider } from './ink-rider';

/** The sign-in pages: the site's dark canvas, the form on the left, the ink rider on the right. */
export function AuthShell({ children }: { children: ReactNode }) {
  const path = usePathname() || '/login';
  const session = useSession();

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas font-sans text-foreground">
      <InkFilters />
      <SkipLink />
      <SiteHeader path={path} session={session} backToSite />
      <main
        id="main"
        className="relative z-2 flex min-h-[min(780px,calc(100dvh-78px))] flex-wrap items-stretch px-[clamp(24px,4vw,64px)]"
      >
        <section className="flex min-w-0 flex-[1_1_460px] items-center pt-3 pb-8">
          <div className="ml-[clamp(0px,4vw,72px)] flex w-[min(440px,100%)] flex-col gap-[22px]">
            {children}
          </div>
        </section>
        <InkRider />
      </main>
      <SiteFooter />
    </div>
  );
}

/** Small mono kicker with a rule before it. */
export function AuthEyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[12px] tracking-[0.14em] text-muted-foreground uppercase">
      <span className="h-px w-7 bg-foreground/45" />
      {children}
    </div>
  );
}

/** The brush filter shared by the headline underline. */
function InkFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <defs>
        <filter id="brush" x="-10%" y="-40%" width="120%" height="180%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9 0.06"
            numOctaves={3}
            seed={7}
            result="n"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="n"
            scale={9}
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

'use client';

import '@fontsource/instrument-serif/400-italic.css';
import { usePathname } from 'next/navigation';
import type { ReactNode, Ref } from 'react';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SkipLink } from '@/components/layout/skip-link';
import { useSession } from '@/lib/session';
import { InkRider, type InkRiderHandle } from './ink-rider';
import { PageSection, Routes } from '@/lib/routes';

/** The sign-in pages: the site's dark canvas, the form on the left, the ink rider on the right (below it when narrow). */
export function AuthShell({
  children,
  riderRef,
}: {
  children: ReactNode;
  riderRef?: Ref<InkRiderHandle>;
}) {
  const path = usePathname() || Routes.Login;
  const session = useSession();

  return (
    <div className="relative min-h-dvh overflow-x-clip bg-canvas-auth font-sans text-foreground">
      <InkFilters />
      <SkipLink />
      {/* On desktop the header, form and painting are one screen; the footer is below the fold. */}
      <div className="flex flex-col lg:min-h-dvh">
        <SiteHeader path={path} session={session} backToSite />
        <main
          id={PageSection.Main}
          className="relative z-2 flex flex-wrap items-stretch gap-8 px-[clamp(20px,4vw,56px)] pt-1 pb-14 lg:min-h-0 lg:flex-1 lg:flex-nowrap lg:pb-[clamp(16px,3vh,32px)]"
        >
          <section className="flex min-w-0 flex-[1_1_460px] items-center">
            <div className="ml-[clamp(0px,5vw,96px)] flex w-[min(460px,100%)] flex-col gap-[26px] py-5 lte-560:ml-0 lg:gap-[clamp(12px,2.2vh,26px)] lg:py-0">
              {children}
            </div>
          </section>
          <InkRider ref={riderRef} />
        </main>
      </div>
      <SiteFooter plain />
    </div>
  );
}

/** Small mono kicker with a rule before it. */
export function AuthEyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[12px] tracking-[0.16em] text-muted-foreground uppercase">
      <span className="h-px w-8 bg-muted-foreground" />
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

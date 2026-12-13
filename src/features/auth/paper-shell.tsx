'use client';

import '@fontsource/instrument-serif/400-italic.css';
import { usePathname } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { SkipLink } from '@/components/layout/skip-link';
import { useSession } from '@/lib/session';

/** The sign-in pages: paper theme, light top bar, the form on the left, the ink rider on the right. */
export function PaperShell({ children }: { children: ReactNode }) {
  const path = usePathname() || '/login';
  const session = useSession();

  return (
    <div className="theme-paper relative min-h-dvh overflow-x-clip bg-background font-sans text-foreground">
      <InkFilters />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(20,18,21,0.10)_0.6px,transparent_0.7px)] bg-size-[3px_3px] opacity-35 mix-blend-multiply"
      />
      <SkipLink />
      <SiteHeader path={path} session={session} theme="light" />
      <main
        id="main"
        className="relative z-2 flex min-h-[min(780px,calc(100dvh-78px))] flex-wrap items-stretch px-[clamp(24px,4vw,64px)]"
      >
        <section className="flex min-w-0 flex-[1_1_460px] items-center pt-3 pb-8">
          <div className="ml-[clamp(0px,4vw,72px)] flex w-[min(440px,100%)] flex-col gap-[22px]">
            {children}
          </div>
        </section>
        <Rider />
      </main>
      <SiteFooter theme="light" />
    </div>
  );
}

/** Small mono kicker with a rule before it. */
export function PaperEyebrow({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 font-mono text-[12px] tracking-[0.14em] text-muted-foreground uppercase">
      <span className="h-px w-7 bg-ink" />
      {children}
    </div>
  );
}

const FLECKS: [string, string, number, number, number, number, number, number][] = [
  // left, top, width, height, dx, dy, duration (s), delay (s)
  ['24%', '34%', 6, 6, -90, -40, 2.6, 0],
  ['22%', '44%', 4, 4, -130, 10, 2.2, 0.7],
  ['28%', '58%', 5, 5, -110, 30, 3, 1.2],
  ['34%', '80%', 7, 4, -70, 18, 1.8, 0.3],
  ['46%', '84%', 5, 3, -90, 10, 2, 1],
  ['30%', '26%', 3, 3, -100, -60, 2.8, 1.6],
];

const RIDER_MASK =
  '[mask-image:linear-gradient(to_right,#000_0%,#000_82%,transparent_100%),linear-gradient(to_bottom,transparent_0%,#000_6%,#000_90%,transparent_100%)] [mask-composite:intersect] [-webkit-mask-image:linear-gradient(to_right,#000_0%,#000_82%,transparent_100%),linear-gradient(to_bottom,transparent_0%,#000_6%,#000_90%,transparent_100%)] [-webkit-mask-composite:source-in]';

/** Ink painting of a galloping rider; flecks of ink fly off behind it. */
function Rider() {
  return (
    <section
      aria-label="Ink painting of a rider on a galloping horse"
      className="relative flex min-w-0 flex-[1_1_520px] items-center justify-center lte-900:hidden!"
    >
      <div
        aria-hidden="true"
        className="absolute top-[12%] right-[17%] size-[130px] rounded-full bg-ember opacity-90"
      />
      <div className="relative aspect-[2/3] h-[min(720px,calc(100dvh-108px))] w-auto max-w-[90%] origin-[50%_80%] animate-gallop mix-blend-multiply motion-reduce:animate-none">
        <img
          src="/signin-rider.jpg"
          alt=""
          width={896}
          height={1344}
          className={`block size-full object-contain ${RIDER_MASK}`}
        />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {FLECKS.map(([left, top, w, h, dx, dy, t, dl]) => (
          <span
            key={`${left}${top}`}
            className="absolute animate-fleck rounded-full bg-ink motion-reduce:animate-none"
            style={
              {
                left,
                top,
                width: w,
                height: h,
                '--fleck-dx': `${String(dx)}px`,
                '--fleck-dy': `${String(dy)}px`,
                '--fleck-duration': `${String(t)}s`,
                '--fleck-delay': `${String(dl)}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="absolute right-[2%] bottom-9 flex flex-col items-end gap-1.5 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
        <span>No. 02 — The ride home</span>
        <span className="text-ink">Your servers. Your stack. Your Mac.</span>
      </div>
    </section>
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

'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';
import { versionLine } from '@/components/shared/closing-cta';
import { config } from '@/lib/config';
import { cn } from '@/lib/utils';
import { Routes } from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';

/** Per-theme strengths of the brush, watermark and mark (colours come from the theme tokens). */
const OPACITY = {
  dark: { ember: 0.9, brush: 0.28, mark: [0.07, 0.1, 0.13] },
  light: { ember: 1, brush: 0.75, mark: [0.1, 0.14, 0.18] },
} as const;

const roundLink =
  'flex size-11 items-center justify-center rounded-full border-[1.5px] border-foreground/28 [transition:background_0.2s,border-color_0.2s] hover:border-foreground/55 hover:bg-foreground/8 paper:border-foreground paper:hover:border-foreground paper:hover:bg-foreground/6';

/**
 * Shared site footer: editorial brush stroke, watermark and links, for dark or paper pages.
 * `plain` (the sign-in pages) has a hairline across the page in place of the brush stroke.
 */
export function SiteFooter({
  theme = 'dark',
  plain = false,
}: {
  theme?: 'dark' | 'light';
  plain?: boolean;
}) {
  const o = OPACITY[theme];
  const filterId = `footer-brush-${theme}`;

  return (
    <footer
      id="footer"
      className={cn(
        'relative z-2 overflow-x-clip px-[clamp(24px,4vw,64px)] pt-6 pb-10',
        plain && 'border-t border-foreground/8 px-[clamp(20px,4vw,56px)] pt-10'
      )}
    >
      {!plain && (
        <svg
          viewBox="0 0 1300 24"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="block h-[18px] w-full"
        >
          <defs>
            <filter id={filterId} x="-10%" y="-40%" width="120%" height="180%">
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
          <path
            d="M6 12 C 300 6, 800 18, 1294 10"
            fill="none"
            className="stroke-foreground"
            strokeOpacity={o.brush}
            strokeWidth="3"
            strokeLinecap="round"
            filter={`url(#${filterId})`}
          />
        </svg>
      )}

      <div
        aria-hidden="true"
        className={cn(
          'mt-10 flex items-center justify-center gap-[clamp(12px,2vw,28px)] select-none',
          plain && 'mt-0'
        )}
      >
        <svg viewBox="0 0 120 120" className="h-auto w-[clamp(90px,13vw,190px)]">
          <rect
            x="16"
            y="80"
            width="88"
            height="18"
            rx="9"
            className="fill-foreground"
            fillOpacity={o.mark[0]}
          />
          <rect
            x="28"
            y="57"
            width="64"
            height="18"
            rx="9"
            className="fill-foreground"
            fillOpacity={o.mark[1]}
          />
          <rect
            x="40"
            y="34"
            width="40"
            height="18"
            rx="9"
            className="fill-foreground"
            fillOpacity={o.mark[2]}
          />
          <circle cx="60" cy="16" r="8" className="fill-ember" fillOpacity={o.ember} />
        </svg>
        <span className="text-[length:clamp(56px,15vw,224px)] leading-[0.9] font-bold tracking-[-0.06em] whitespace-nowrap text-foreground/7 paper:text-foreground/9">
          {plain ? 'stackroost' : 'Stackroost'}
        </span>
      </div>

      <nav aria-label="Footer" className="mt-12 flex flex-wrap justify-center gap-x-12 gap-y-4">
        <FooterLink href={Routes.Features}>Features</FooterLink>
        <FooterLink href={Routes.Pricing}>Pricing</FooterLink>
        <DownloadLink
          className="text-[15px] text-foreground hover:text-foreground hover:opacity-60"
        >
          Download
        </DownloadLink>
        <FooterLink href={Routes.Docs}>Docs</FooterLink>
        <FooterLink href={Routes.Account}>Account</FooterLink>
      </nav>

      <div className="mt-7 flex justify-center gap-3.5">
        <a href={config.repoUrl} aria-label="Stackroost on GitHub" className={roundLink}>
          <LineIcon>
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
          </LineIcon>
        </a>
        {config.supportEmail && (
          <a
            href={`mailto:${config.supportEmail}`}
            aria-label="Email Stackroost support"
            className={roundLink}
          >
            <LineIcon>
              <rect x="2" y="4" width="20" height="16" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </LineIcon>
          </a>
        )}
      </div>

      <div className="mt-7 flex justify-center gap-8">
        <Link
          href={Routes.Terms}
          className="text-[13px] text-muted-foreground hover:text-foreground"
        >
          Terms of Use
        </Link>
        <Link
          href={Routes.Privacy}
          className="text-[13px] text-muted-foreground hover:text-foreground"
        >
          Privacy Policy
        </Link>
      </div>
      <p className="mt-4 mb-0 text-center text-[13px] text-faint">
        © {new Date().getFullYear()} {config.company} ·{' '}
        {versionLine('Stackroost is made for macOS')}
      </p>
    </footer>
  );
}

function FooterLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="text-[15px] text-foreground hover:text-foreground hover:opacity-60"
    >
      {children}
    </Link>
  );
}

function LineIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="stroke-foreground"
    >
      {children}
    </svg>
  );
}

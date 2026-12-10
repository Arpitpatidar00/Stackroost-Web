'use client';

import Link from 'next/link';
import type { CSSProperties, ReactNode } from 'react';
import { config } from '../lib/config';
import { versionLine } from './Glow';

const THEMES = {
  dark: {
    ink: '#F4F1EC',
    faint: '#8E8884',
    ember: '#FF7A2F',
    emberOpacity: 0.9,
    brushOpacity: 0.28,
    markOpacities: [0.07, 0.1, 0.13] as const,
    wordmark: 'rgba(244,241,236,0.07)',
    roundBorder: 'rgba(244,241,236,0.28)',
  },
  light: {
    ink: '#141215',
    faint: '#8A847C',
    ember: '#E2600F',
    emberOpacity: 1,
    brushOpacity: 0.75,
    markOpacities: [0.1, 0.14, 0.18] as const,
    wordmark: 'rgba(20,18,21,0.09)',
    roundBorder: '#141215',
  },
};

/** Shared site footer matching the editorial brush-and-watermark design, themed for dark or light pages. */
export function Footer({ theme = 'dark' }: { theme?: 'dark' | 'light' }) {
  const t = THEMES[theme];
  const filterId = `footer-brush-${theme}`;
  const round: CSSProperties = {
    width: 44,
    height: 44,
    borderRadius: 9999,
    border: `1.5px solid ${t.roundBorder}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.2s, border-color 0.2s',
  };

  return (
    <footer
      id="footer"
      className={`site-footer site-footer-${theme}`}
      style={{
        position: 'relative',
        zIndex: 2,
        overflowX: 'clip',
        padding: '24px clamp(24px, 4vw, 64px) 40px',
      }}
    >
      <svg
        viewBox="0 0 1300 24"
        preserveAspectRatio="none"
        style={{ display: 'block', width: '100%', height: 18 }}
        aria-hidden="true"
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
          stroke={t.ink}
          strokeOpacity={t.brushOpacity}
          strokeWidth="3"
          strokeLinecap="round"
          filter={`url(#${filterId})`}
        />
      </svg>

      <div
        aria-hidden="true"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 'clamp(12px, 2vw, 28px)',
          marginTop: 40,
          userSelect: 'none',
        }}
      >
        <svg viewBox="0 0 120 120" style={{ width: 'clamp(90px, 13vw, 190px)', height: 'auto' }}>
          <rect
            x="16"
            y="80"
            width="88"
            height="18"
            rx="9"
            fill={t.ink}
            fillOpacity={t.markOpacities[0]}
          />
          <rect
            x="28"
            y="57"
            width="64"
            height="18"
            rx="9"
            fill={t.ink}
            fillOpacity={t.markOpacities[1]}
          />
          <rect
            x="40"
            y="34"
            width="40"
            height="18"
            rx="9"
            fill={t.ink}
            fillOpacity={t.markOpacities[2]}
          />
          <circle cx="60" cy="16" r="8" fill={t.ember} fillOpacity={t.emberOpacity} />
        </svg>
        <span
          style={{
            fontSize: 'clamp(56px, 15vw, 224px)',
            lineHeight: 0.9,
            fontWeight: 700,
            letterSpacing: '-0.06em',
            color: t.wordmark,
            whiteSpace: 'nowrap',
          }}
        >
          stackroost
        </span>
      </div>

      <nav
        className="flinks"
        aria-label="Footer"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'center',
          gap: '16px 48px',
          marginTop: 48,
        }}
      >
        <Link href="/features">Features</Link>
        <Link href="/pricing">Pricing</Link>
        <a href={config.downloadUrl}>Download</a>
        <Link href="/#resources">Docs</Link>
        <Link href="/account">Account</Link>
      </nav>

      <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 28 }}>
        <Link
          href="/#resources"
          aria-label="Stackroost on GitHub"
          className="round-link"
          style={round}
        >
          <LineIcon color={t.ink}>
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
          </LineIcon>
        </Link>
        <Link
          href="/#resources"
          aria-label="Email Stackroost support"
          className="round-link"
          style={round}
        >
          <LineIcon color={t.ink}>
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </LineIcon>
        </Link>
      </div>

      <div
        className="flegal"
        style={{ display: 'flex', justifyContent: 'center', gap: 32, marginTop: 28 }}
      >
        <Link href="/#resources">Terms of Use</Link>
        <Link href="/#resources">Privacy Policy</Link>
      </div>
      <p style={{ margin: '16px 0 0', textAlign: 'center', fontSize: 13, color: t.faint }}>
        © {new Date().getFullYear()} {config.company} · {versionLine('Stackroost is made for macOS')}
      </p>
    </footer>
  );
}

function LineIcon({ color, children }: { color: string; children: ReactNode }) {
  return (
    <svg
      width="19"
      height="19"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

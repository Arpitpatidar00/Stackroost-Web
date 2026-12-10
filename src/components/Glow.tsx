'use client';

import Link from 'next/link';
import type { CSSProperties } from 'react';
import { config } from '../lib/config';
import { ICONS, Icon } from './Icon';

/** The design's warm "smoked glass" panel (closing CTA, account plan card, licensing mock-up). */
export const GLOW: CSSProperties = {
  backgroundColor: '#CFC6BD',
  backgroundImage:
    'radial-gradient(900px 520px at 85% 10%, rgba(255,170,120,0.65), transparent 62%), radial-gradient(900px 640px at 5% 95%, rgba(150,140,160,0.75), transparent 60%), radial-gradient(700px 420px at 30% 20%, rgba(250,246,240,0.9), transparent 70%), radial-gradient(800px 500px at 70% 90%, rgba(120,110,120,0.6), transparent 70%)',
  backgroundRepeat: 'no-repeat',
};

export const versionLine = (suffix: string) =>
  config.appVersion ? `v${config.appVersion} · ${suffix}` : suffix;

/** Closing call to action, as designed. */
export function ClosingCta() {
  return (
    <section style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px 96px' }}>
      <div
        style={{
          ...GLOW,
          position: 'relative',
          overflow: 'hidden',
          borderRadius: 36,
          padding: 'clamp(40px, 7vw, 96px) clamp(24px, 5vw, 72px)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          gap: 22,
        }}
      >
        <img
          src="/app-icon.svg"
          alt="Stackroost app icon"
          style={{ width: 112, height: 112, filter: 'drop-shadow(0 20px 30px rgba(0,0,0,0.35))' }}
        />
        <h2
          style={{
            margin: 0,
            fontSize: 'clamp(36px, 5.5vw, 68px)',
            lineHeight: 1.02,
            fontWeight: 600,
            letterSpacing: '-0.035em',
            color: '#141215',
            maxWidth: 760,
          }}
        >
          One window for everything you run.
        </h2>
        <p style={{ margin: 0, fontSize: 19, lineHeight: 1.5, color: '#3B3740', maxWidth: 560 }}>
          Download Stackroost, paste your licence key, and pick the modules you need.
        </p>
        <div
          style={{
            display: 'flex',
            gap: 12,
            flexWrap: 'wrap',
            justifyContent: 'center',
            marginTop: 6,
          }}
        >
          <a
            href={config.downloadUrl}
            className="pill p-dark"
            style={{ height: 52, padding: '0 28px', fontSize: 16 }}
          >
            <Icon svg={ICONS.download} />
            Download for macOS
          </a>
          <Link
            href="/pricing"
            className="pill p-frost"
            style={{ height: 52, padding: '0 28px', fontSize: 16 }}
          >
            See plans
          </Link>
        </div>
        <span className="mono" style={{ fontSize: 12, color: '#3B3740' }}>
          {versionLine('macOS 11 or later')}
        </span>
      </div>
    </section>
  );
}

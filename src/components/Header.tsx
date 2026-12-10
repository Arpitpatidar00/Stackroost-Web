'use client';

import Link from 'next/link';
import { config } from '../lib/config';
import type { Session } from '../lib/session';

const BASE_LINKS: [string, string][] = [
  ['/features', 'Features'],
  ['/#servers', 'Servers'],
  ['/#databases', 'Databases'],
  ['/pricing', 'Pricing'],
];

/** Each artboard's nav: the shared links, plus the page's own extras. */
const EXTRA_LINKS: Record<string, [string, string][]> = {
  '/': [
    ['/#resources', 'Docs'],
    ['/#resources', 'Changelog'],
  ],
  '/features': [['/features#shortcuts', 'Shortcuts']],
};

/** Site header, as designed: sticky smoked-glass bar. The account page shows who is signed in. */
export function Header({ path, session }: { path: string; session: Session }) {
  const links = [...BASE_LINKS, ...(EXTRA_LINKS[path] ?? [])];
  const signedIn = session.state === 'signed-in' ? session.me : null;
  const onAccount = path === '/account';
  return (
    <header
      style={{
        position: 'sticky',
        top: 0,
        zIndex: 10,
        background: 'rgba(20, 18, 21, 0.72)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.09)',
      }}
    >
      <nav
        aria-label="Main"
        style={{
          maxWidth: 1200,
          margin: '0 auto',
          padding: '0 24px',
          height: 64,
          display: 'flex',
          alignItems: 'center',
          gap: 32,
        }}
      >
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#F4F1EC' }}>
          <img src="/mark.svg" alt="" style={{ width: 28, height: 28 }} />
          <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>
            stackroost
          </span>
        </Link>
        <div className="navlinks" style={{ display: 'flex', gap: 28, fontSize: 15, flexGrow: 1 }}>
          {links.map(([href, label]) => (
            <Link
              key={label}
              href={href}
              aria-current={path === href ? 'page' : undefined}
              style={path === href ? { color: '#F4F1EC' } : undefined}
            >
              {label}
            </Link>
          ))}
        </div>
        {onAccount && signedIn ? (
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="mono hide-sm" style={{ fontSize: 13, color: '#A8A3A0' }}>
              {signedIn.email}
            </span>
            <span
              aria-hidden="true"
              style={{
                width: 36,
                height: 36,
                borderRadius: 9999,
                background: 'rgba(255, 122, 47, 0.16)',
                color: '#FF8A47',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              {signedIn.email.charAt(0).toUpperCase()}
            </span>
          </div>
        ) : (
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginLeft: 'auto' }}>
            <Link
              href={signedIn ? '/account' : '/login'}
              className="hide-sm"
              style={{ fontSize: 15, color: '#A8A3A0' }}
            >
              {signedIn ? 'Account' : 'Sign in'}
            </Link>
            <a
              href={config.downloadUrl}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                height: 40,
                padding: '0 18px',
                borderRadius: 9999,
                background: '#F4F1EC',
                color: '#141215',
                fontSize: 14,
                fontWeight: 500,
              }}
            >
              Download
            </a>
          </div>
        )}
      </nav>
    </header>
  );
}

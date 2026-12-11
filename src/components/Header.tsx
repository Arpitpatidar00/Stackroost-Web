'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { api } from '../lib/api';
import { config } from '../lib/config';
import { resetSession, type Session } from '../lib/session';

interface NavItem {
  code: string;
  href: string;
  label: string;
  match?: string;
}

const STEP_DEG = 21;
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const HEX_NODES = [0, 45, 90, 135, 180, 225, 270, 315];

/**
 * Floating two-corner header (brand pill left, account + dial trigger right)
 * that expands into a full-screen smoked-glass blur with an interactive rotary
 * navigation dial on the right edge.
 */
export function Header({
  path,
  session,
  theme = 'dark',
}: {
  path: string;
  session: Session;
  theme?: 'dark' | 'light';
}) {
  const signedIn = session.state === 'signed-in' ? session.me : null;
  const accent = theme === 'light' ? '#E2600F' : '#FF7A2F';
  const gradId = `dial-face-${theme}`;

  const items = useMemo<NavItem[]>(
    () => [
      { code: '01', href: '/', label: 'Home', match: '/' },
      { code: '02', href: '/features', label: 'Features', match: '/features' },
      { code: '03', href: '/#servers', label: 'Servers' },
      { code: '04', href: '/#databases', label: 'Databases' },
      { code: '05', href: '/pricing', label: 'Pricing', match: '/pricing' },
      { code: '06', href: '/#resources', label: 'Docs' },
      signedIn
        ? { code: '07', href: '/account', label: 'Account', match: '/account' }
        : { code: '07', href: '/login', label: 'Sign in', match: '/login' },
    ],
    [signedIn]
  );

  const routeIdx = useMemo(() => {
    const found = items.findIndex((item) => item.match !== undefined && item.match === path);
    return found >= 0 ? found : 0;
  }, [items, path]);

  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(routeIdx);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const wheelLock = useRef(0);
  const wheelAccum = useRef(0);

  useEffect(() => {
    setOpen(false);
    setActiveIdx(routeIdx);
    setHoverIdx(null);
  }, [path, routeIdx]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [signedIn?.avatarUrl]);

  useEffect(() => {
    if (!open) return;
    setActiveIdx(routeIdx);
    setHoverIdx(null);
    wheelAccum.current = 0;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveIdx((i) => Math.min(items.length - 1, i + 1));
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveIdx((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, routeIdx, items.length]);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await api('/v1/auth/logout', { method: 'POST' });
    } finally {
      resetSession();
      window.location.assign('/');
    }
  };

  const onDialWheel = (e: React.WheelEvent) => {
    const now = performance.now();
    if (now - wheelLock.current < 200) {
      wheelAccum.current = 0;
      return;
    }
    wheelAccum.current += e.deltaY;
    if (Math.abs(wheelAccum.current) < 42) return;
    const dir = wheelAccum.current > 0 ? 1 : -1;
    wheelAccum.current = 0;
    wheelLock.current = now;
    setActiveIdx((i) => Math.max(0, Math.min(items.length - 1, i + dir)));
  };

  const initial = (signedIn?.name?.trim() || signedIn?.email || '?').charAt(0).toUpperCase();
  const showAvatar = Boolean(signedIn?.avatarUrl && !avatarFailed);
  const dialAngle = -activeIdx * STEP_DEG;

  return (
    <>
      <header className={`dial-bar dial-bar-${theme}${open ? ' is-open' : ''}`}>
        <nav aria-label="Main" className="dial-bar-inner">
          <Link href="/" className="dial-brand-pill" onClick={() => setOpen(false)}>
            <MarkGlyph light={theme === 'light'} />
            <span className="dial-brand-word">stackroost</span>
          </Link>

          <div className="dial-bar-actions">
            {theme === 'light' ? (
              <Link href="/" className="ink-link dial-back-link" onClick={() => setOpen(false)}>
                ← Back to site
              </Link>
            ) : signedIn ? (
              <Link
                href="/account"
                className="dial-user-pill"
                aria-label={`Account (${signedIn.name?.trim() || signedIn.email})`}
                onClick={() => setOpen(false)}
              >
                <span aria-hidden="true" className="dial-avatar">
                  {showAvatar ? (
                    <img
                      src={signedIn.avatarUrl!}
                      alt=""
                      width={30}
                      height={30}
                      referrerPolicy="no-referrer"
                      className="dial-avatar-img"
                      onError={() => setAvatarFailed(true)}
                    />
                  ) : (
                    initial
                  )}
                </span>
                <span className="dial-user-label">You</span>
              </Link>
            ) : (
              <Link
                href="/login"
                className="dial-signin-pill hide-sm"
                onClick={() => setOpen(false)}
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              className={`dial-trigger${open ? ' is-open' : ''}`}
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
              aria-controls="rotary-nav-overlay"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <TriangleGlyph color={accent} /> : <MenuBarsGlyph />}
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <div
          id="rotary-nav-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className={`dial-overlay dial-overlay-${theme}`}
          onWheel={onDialWheel}
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          {/* Right-anchored rotary dial + radial fan of items */}
          <div className="dial-stage" onClick={(e) => e.stopPropagation()}>
            <div className="dial-items" role="list">
              {items.map((item, idx) => {
                const diff = idx - activeIdx;
                const isActive = diff === 0;
                const visible = Math.abs(diff) <= 4;
                if (!visible) return null;

                const arcDeg = diff * STEP_DEG;
                const tiltDeg = diff * 12;
                const isHovered = hoverIdx === idx;
                const opacity = isActive || isHovered ? 1 : Math.max(0.32, 0.84 - Math.abs(diff) * 0.18);

                return (
                  <div
                    key={item.code}
                    role="listitem"
                    className={`dial-item-slot${isActive ? ' is-active' : ''}${isHovered ? ' is-hovered' : ''}`}
                    style={
                      {
                        '--arc-deg': `${String(arcDeg)}deg`,
                        '--tilt-deg': `${String(tiltDeg)}deg`,
                        opacity,
                      } as React.CSSProperties
                    }
                    onMouseEnter={() => setHoverIdx(idx)}
                    onMouseLeave={() => setHoverIdx((cur) => (cur === idx ? null : cur))}
                  >
                    <Link
                      href={item.href}
                      aria-current={item.match === path ? 'page' : undefined}
                      className={`dial-item-link${isActive ? ' is-active' : ''}${isHovered ? ' is-hovered' : ''}`}
                      onFocus={() => setActiveIdx(idx)}
                      onClick={() => setOpen(false)}
                    >
                      {isActive && (
                        <span className="mono dial-item-eyebrow">
                          § {item.code} · {item.match === path ? 'ACTIVE' : 'SELECT'}
                        </span>
                      )}
                      <span className="dial-item-title">{item.label}</span>
                      {isActive && <span aria-hidden="true" className="dial-item-rule" />}
                    </Link>
                  </div>
                );
              })}
            </div>

            {/* Precision SVG rotary dial */}
            <div className="dial-wheel-wrap">
              <svg
                viewBox="0 0 460 460"
                className="dial-svg"
                aria-hidden="true"
                style={{ transform: `rotate(${String(dialAngle)}deg)` }}
              >
                <defs>
                  <radialGradient id={gradId} cx="45%" cy="50%" r="55%">
                    {theme === 'light' ? (
                      <>
                        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
                        <stop offset="70%" stopColor="#F5F2EC" stopOpacity="0.98" />
                        <stop offset="100%" stopColor="#E6E1D7" stopOpacity="0.99" />
                      </>
                    ) : (
                      <>
                        <stop offset="0%" stopColor="#262228" stopOpacity="0.96" />
                        <stop offset="70%" stopColor="#19161B" stopOpacity="0.96" />
                        <stop offset="100%" stopColor="#121014" stopOpacity="0.98" />
                      </>
                    )}
                  </radialGradient>
                </defs>

                {/* Base plate & outer hairline */}
                <circle
                  cx="230"
                  cy="230"
                  r="224"
                  fill={`url(#${gradId})`}
                  stroke={theme === 'light' ? 'rgba(20,18,21,0.22)' : 'rgba(244,241,236,0.22)'}
                  strokeWidth="1.25"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="218"
                  fill="none"
                  stroke={theme === 'light' ? 'rgba(20,18,21,0.08)' : 'rgba(244,241,236,0.08)'}
                  strokeWidth="1"
                />

                {/* 72 degree ticks */}
                {TICKS.map((deg) => {
                  const major = deg % 15 === 0;
                  const r1 = major ? 196 : 204;
                  const r2 = 214;
                  const rad = (deg * Math.PI) / 180;
                  return (
                    <line
                      key={deg}
                      x1={230 + Math.cos(rad) * r1}
                      y1={230 + Math.sin(rad) * r1}
                      x2={230 + Math.cos(rad) * r2}
                      y2={230 + Math.sin(rad) * r2}
                      stroke={
                        theme === 'light'
                          ? major
                            ? 'rgba(20,18,21,0.6)'
                            : 'rgba(20,18,21,0.22)'
                          : major
                            ? 'rgba(244,241,236,0.55)'
                            : 'rgba(244,241,236,0.2)'
                      }
                      strokeWidth={major ? '1.3' : '0.8'}
                    />
                  );
                })}

                {/* Hex node markers around perimeter */}
                {HEX_NODES.map((deg) => {
                  const rad = (deg * Math.PI) / 180;
                  const cx = 230 + Math.cos(rad) * 184;
                  const cy = 230 + Math.sin(rad) * 184;
                  return (
                    <g key={deg} transform={`translate(${String(cx)}, ${String(cy)})`}>
                      <circle
                        r="5.5"
                        fill={theme === 'light' ? 'rgba(251,250,246,0.9)' : 'rgba(20,18,21,0.8)'}
                        stroke={theme === 'light' ? 'rgba(20,18,21,0.32)' : 'rgba(244,241,236,0.3)'}
                        strokeWidth="1"
                      />
                      <circle
                        r="1.4"
                        fill={theme === 'light' ? 'rgba(20,18,21,0.6)' : 'rgba(244,241,236,0.55)'}
                      />
                    </g>
                  );
                })}

                {/* Inner notched gear ring & dashed orbital ring */}
                <circle
                  cx="230"
                  cy="230"
                  r="134"
                  fill="none"
                  stroke={theme === 'light' ? 'rgba(20,18,21,0.16)' : 'rgba(244,241,236,0.16)'}
                  strokeWidth="1"
                  strokeDasharray="10 6"
                />
                <circle
                  cx="230"
                  cy="230"
                  r="104"
                  fill="none"
                  stroke={theme === 'light' ? 'rgba(20,18,21,0.12)' : 'rgba(244,241,236,0.12)'}
                  strokeWidth="1"
                  strokeDasharray="3 5"
                />
              </svg>

              {/* Fixed 9-o'clock active ember arc + target hex + micro label */}
              <svg viewBox="0 0 460 460" className="dial-svg-overlay" aria-hidden="true">
                {/* Active ember arc on the left (around 180 deg) */}
                <path
                  d="M 21 182 A 212 212 0 0 0 21 278"
                  fill="none"
                  stroke={accent}
                  strokeWidth="5"
                  strokeLinecap="round"
                  opacity="0.92"
                />
                {/* Target reticle at 9 o'clock */}
                <g transform="translate(56, 230)">
                  <circle
                    r="11"
                    fill={theme === 'light' ? 'rgba(226,96,15,0.1)' : 'rgba(255,122,47,0.12)'}
                    stroke={accent}
                    strokeWidth="1.25"
                  />
                  <circle r="3" fill={accent} />
                </g>
                <line
                  x1="12"
                  y1="230"
                  x2="38"
                  y2="230"
                  stroke={theme === 'light' ? 'rgba(20,18,21,0.5)' : 'rgba(244,241,236,0.5)'}
                  strokeWidth="1.2"
                />
                <text
                  x="130"
                  y="328"
                  fill={theme === 'light' ? 'rgba(20,18,21,0.45)' : 'rgba(244,241,236,0.42)'}
                  fontSize="10"
                  letterSpacing="2.4"
                  fontFamily="Geist Mono, ui-monospace, monospace"
                >
                  § · NAV
                </text>
              </svg>

              {/* Central hub close button */}
              <button
                type="button"
                className="dial-hub"
                aria-label="Close navigation menu"
                onClick={() => setOpen(false)}
              >
                <span className="dial-hub-core">
                  <TriangleGlyph color={accent} />
                </span>
              </button>
            </div>
          </div>

          {/* Bottom-left utility bar inside open overlay: Download + Account/Sign out + hint */}
          <div className="dial-footer-bar" onClick={(e) => e.stopPropagation()}>
            <div className="dial-footer-actions">
              <a href={config.downloadUrl} className="dial-download-pill">
                <DownloadGlyph />
                Download for macOS
              </a>
              {signedIn ? (
                <div className="dial-signed-chip">
                  <span className="dial-avatar" aria-hidden="true">
                    {showAvatar ? (
                      <img
                        src={signedIn.avatarUrl!}
                        alt=""
                        width={28}
                        height={28}
                        referrerPolicy="no-referrer"
                        className="dial-avatar-img"
                      />
                    ) : (
                      initial
                    )}
                  </span>
                  <div className="dial-signed-meta">
                    <span className="dial-signed-name">
                      {signedIn.name?.trim() || signedIn.email}
                    </span>
                    {signedIn.name?.trim() && (
                      <span className="mono dial-signed-email">{signedIn.email}</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="dial-signout-btn"
                    disabled={signingOut}
                    onClick={() => void signOut()}
                  >
                    {signingOut ? '…' : 'Sign out'}
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  className="dial-outline-pill"
                  onClick={() => setOpen(false)}
                >
                  Sign in
                </Link>
              )}
            </div>
            <p className="mono dial-hint hide-sm">
              CLICK AN ITEM · SCROLL OR ↑ ↓ TO ROTATE · ESC TO CLOSE
            </p>
          </div>
        </div>
      )}
    </>
  );
}

function MarkGlyph({ light }: { light: boolean }) {
  const ink = light ? '#141215' : '#F4F1EC';
  const ember = light ? '#E2600F' : '#FF7A2F';
  return (
    <svg width="24" height="24" viewBox="0 0 120 120" aria-hidden="true">
      <rect x="16" y="80" width="88" height="18" rx="9" fill={ink} fillOpacity="0.45" />
      <rect x="28" y="57" width="64" height="18" rx="9" fill={ink} fillOpacity="0.72" />
      <rect x="40" y="34" width="40" height="18" rx="9" fill={ink} />
      <circle cx="60" cy="16" r="14" fill="none" stroke={ember} strokeOpacity="0.35" strokeWidth="2.5" />
      <circle cx="60" cy="16" r="8" fill={ember} />
    </svg>
  );
}

function MenuBarsGlyph() {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 9h14" />
      <path d="M5 15h14" />
    </svg>
  );
}

function TriangleGlyph({ color }: { color: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" fill={color} aria-hidden="true">
      <path d="M8 3 14 13H2Z" />
    </svg>
  );
}

function DownloadGlyph() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

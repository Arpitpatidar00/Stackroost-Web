'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState, type CSSProperties, type WheelEvent } from 'react';
import { api } from '@/lib/api';
import { resetSession, type Session } from '@/lib/session';
import { cn } from '@/lib/utils';
import { Routes } from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';

export interface NavItem {
  code: string;
  href: string;
  label: string;
  match?: string;
}

type Me = Extract<Session, { state: 'signed-in' }>['me'];

const STEP_DEG = 21;
const TICKS = Array.from({ length: 72 }, (_, i) => i * 5);
const HEX_NODES = [0, 45, 90, 135, 180, 225, 270, 315];

/** Full-screen smoked-glass overlay with the rotary dial on the right edge and actions bottom-left. */
export function RotaryNav({
  items,
  path,
  theme,
  signedIn,
  avatarFailed,
  onClose,
}: {
  items: NavItem[];
  path: string;
  theme: 'dark' | 'light';
  signedIn: Me | null;
  avatarFailed: boolean;
  onClose: () => void;
}) {
  const routeIdx = useMemo(() => {
    const found = items.findIndex((item) => item.match !== undefined && item.match === path);
    return found >= 0 ? found : 0;
  }, [items, path]);

  const [activeIdx, setActiveIdx] = useState(routeIdx);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const wheelLock = useRef(0);
  const wheelAccum = useRef(0);

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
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
  }, [items.length, onClose]);

  const signOut = async () => {
    setSigningOut(true);
    try {
      await api('/v1/auth/logout', { method: 'POST' });
    } finally {
      resetSession();
      window.location.assign(Routes.Home);
    }
  };

  const onWheel = (e: WheelEvent) => {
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

  return (
    <div
      id="rotary-nav-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Site navigation"
      onWheel={onWheel}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        'fixed inset-0 z-50 animate-fade-in overflow-hidden backdrop-blur-[24px] backdrop-saturate-[125%]',
        '[background:radial-gradient(900px_600px_at_90%_50%,rgba(255,122,47,0.12),rgba(12,10,13,0.78)_65%),rgba(12,10,13,0.72)]',
        'paper:[background:radial-gradient(900px_600px_at_90%_50%,rgba(226,96,15,0.08),rgba(237,233,224,0.84)_65%),rgba(237,233,224,0.78)]'
      )}
    >
      {/* Right-anchored rotary dial + radial fan of items */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="absolute top-1/2 right-0 size-0 -translate-y-1/2 [--dial-offset:205px] [--dial-r:230px] [--dial-size:460px] lte-640:[--dial-offset:142px] lte-640:[--dial-r:160px] lte-640:[--dial-size:320px]"
      >
        <div
          role="list"
          className="absolute top-0 right-[calc(var(--dial-offset)*-1+var(--dial-r))] size-0"
        >
          {items.map((item, idx) => {
            const diff = idx - activeIdx;
            if (Math.abs(diff) > 4) return null;
            const isActive = diff === 0;
            const isHovered = hoverIdx === idx;
            const opacity =
              isActive || isHovered ? 1 : Math.max(0.32, 0.84 - Math.abs(diff) * 0.18);

            return (
              <div
                key={item.code}
                role="listitem"
                onMouseEnter={() => setHoverIdx(idx)}
                onMouseLeave={() => setHoverIdx((cur) => (cur === idx ? null : cur))}
                style={
                  {
                    '--arc-deg': `${String(diff * STEP_DEG)}deg`,
                    '--tilt-deg': `${String(diff * 12)}deg`,
                    opacity,
                  } as CSSProperties
                }
                className="absolute top-0 left-0 origin-top-left [transform:rotate(var(--arc-deg))_translateX(calc((var(--dial-r)+34px)*-1))_rotate(calc(var(--arc-deg)*-1+var(--tilt-deg)))] [transition:transform_0.22s_cubic-bezier(0.2,0.85,0.3,1),opacity_0.16s_ease] lte-640:[transform:rotate(var(--arc-deg))_translateX(calc((var(--dial-r)+22px)*-1))_rotate(calc(var(--arc-deg)*-1+var(--tilt-deg)))]"
              >
                <Link
                  href={item.href}
                  aria-current={item.match === path ? 'page' : undefined}
                  // Keyboard focus only: a mouse press also focuses the link, and turning the dial
                  // then would move the item out from under the pointer before the click lands.
                  onFocus={(e) => {
                    if (e.currentTarget.matches(':focus-visible')) setActiveIdx(idx);
                  }}
                  onClick={onClose}
                  className={cn(
                    'flex -translate-x-full -translate-y-1/2 flex-col items-end gap-[5px] rounded-full px-3 py-2 text-right whitespace-nowrap text-muted-foreground transition-[color,background] duration-[140ms] ease-[ease] hover:text-foreground',
                    (isActive || isHovered) && 'text-foreground',
                    !isActive && 'hover:bg-white/8',
                    !isActive && isHovered && 'bg-white/8'
                  )}
                >
                  {isActive && (
                    <span className="font-mono text-[10.5px] tracking-[0.18em] text-ember-light uppercase">
                      § {item.code} · {item.match === path ? 'ACTIVE' : 'SELECT'}
                    </span>
                  )}
                  <span
                    className={
                      isActive
                        ? 'text-[length:clamp(26px,3.2vw,36px)] leading-none font-bold tracking-[-0.02em] text-foreground uppercase lte-640:text-[24px]'
                        : 'font-mono text-[12px] font-normal tracking-[0.16em] uppercase lte-640:text-[11px]'
                    }
                  >
                    {item.label}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="mt-0.5 h-px w-full max-w-[130px] bg-[linear-gradient(to_left,var(--ember),rgba(244,241,236,0.25))] paper:bg-[linear-gradient(to_left,var(--ember),rgba(20,18,21,0.2))]"
                    />
                  )}
                </Link>
              </div>
            );
          })}
        </div>

        <div className="absolute top-[calc(var(--dial-r)*-1)] right-[calc(var(--dial-offset)*-1)] size-(--dial-size)">
          <DialFace theme={theme} angle={-activeIdx * STEP_DEG} />
          <DialMarker theme={theme} />
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={onClose}
            className={cn(
              'absolute top-1/2 left-1/2 flex size-[82px] -translate-1/2 cursor-pointer items-center justify-center rounded-full border border-cream/20 bg-[radial-gradient(circle_at_35%_35%,#2b262e,#151317_75%)] [padding:revert] shadow-[0_8px_24px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.12)] transition-[border-color,scale] duration-200 ease-[ease] hover:scale-104 hover:border-ember/65 lte-640:size-[62px]',
              'paper:border-ink/18 paper:bg-[radial-gradient(circle_at_35%_35%,#ffffff,#ebe6dc_75%)] paper:shadow-[0_8px_22px_rgba(20,18,21,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] paper:hover:border-ember/65'
            )}
          >
            <span className="flex size-12 items-center justify-center rounded-full border border-ember/38 bg-ember/12 paper:bg-ember/10 lte-640:size-[38px]">
              <TriangleGlyph />
            </span>
          </button>
        </div>
      </div>

      {/* Bottom-left utility bar: Download + account/sign out + hint */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="pointer-events-none fixed inset-x-[clamp(16px,3vw,36px)] bottom-[clamp(18px,3vw,30px)] flex flex-wrap items-center justify-between gap-x-6 gap-y-3"
      >
        <div className="pointer-events-auto flex flex-wrap items-center gap-2.5">
          <DownloadLink
            className="inline-flex h-[42px] items-center gap-2 rounded-full bg-primary px-[18px] text-[14px] font-medium text-primary-foreground hover:bg-white hover:text-primary-foreground paper:hover:bg-[#2a2629]"
          >
            <DownloadGlyph />
            Download for macOS
          </DownloadLink>
          {signedIn ? (
            <div className="inline-flex h-[42px] items-center gap-2.5 rounded-full border border-white/14 bg-white/5 py-1 pr-1.5 pl-[7px]">
              <UserAvatar me={signedIn} size={28} failed={avatarFailed} />
              <div className="flex max-w-[190px] flex-col leading-[1.15]">
                <span className="truncate text-[13px] font-medium text-foreground">
                  {signedIn.name?.trim() || signedIn.email}
                </span>
                {signedIn.name?.trim() && (
                  <span className="truncate font-mono text-[10.5px] text-muted-foreground">
                    {signedIn.email}
                  </span>
                )}
              </div>
              <button
                type="button"
                disabled={signingOut}
                onClick={() => void signOut()}
                className="h-[30px] cursor-pointer rounded-full border border-destructive/45 bg-destructive/12 px-3 text-[12px] font-medium text-[#ff8084] enabled:hover:bg-destructive/22"
              >
                {signingOut ? '…' : 'Sign out'}
              </button>
            </div>
          ) : (
            <Link
              href={Routes.Login}
              onClick={onClose}
              className="inline-flex h-[42px] items-center rounded-full border border-white/18 bg-white/5 px-[18px] text-[14px] font-medium text-foreground hover:bg-white/10 hover:text-foreground paper:border-ink/22 paper:bg-paper-card/72 paper:hover:bg-paper-card"
            >
              Sign in
            </Link>
          )}
        </div>
        <p className="m-0 font-mono text-[10.5px] tracking-[0.14em] text-muted-foreground/65 paper:text-ink-body/70 lte-760:hidden">
          CLICK AN ITEM · SCROLL OR ↑ ↓ TO ROTATE · ESC TO CLOSE
        </p>
      </div>
    </div>
  );
}

/** The rotating plate: hairlines, 72 degree ticks, hex nodes and orbital rings. */
function DialFace({ theme, angle }: { theme: 'dark' | 'light'; angle: number }) {
  const light = theme === 'light';
  const gradId = `dial-face-${theme}`;
  return (
    <svg
      viewBox="0 0 460 460"
      aria-hidden="true"
      style={{ transform: `rotate(${String(angle)}deg)` }}
      className="pointer-events-none absolute inset-0 size-full overflow-visible drop-shadow-[-18px_18px_48px_rgba(0,0,0,0.55)] transition-transform duration-[220ms] ease-[cubic-bezier(0.2,0.85,0.3,1)] paper:drop-shadow-[-14px_14px_38px_rgba(20,18,21,0.16)]"
    >
      <defs>
        <radialGradient id={gradId} cx="45%" cy="50%" r="55%">
          {light ? (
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
        className="stroke-foreground"
        strokeOpacity="0.22"
        strokeWidth="1.25"
      />
      <circle
        cx="230"
        cy="230"
        r="218"
        fill="none"
        className="stroke-foreground"
        strokeOpacity="0.08"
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
            className="stroke-foreground"
            strokeOpacity={major ? (light ? 0.6 : 0.55) : light ? 0.22 : 0.2}
            strokeWidth={major ? '1.3' : '0.8'}
          />
        );
      })}

      {/* Hex node markers around the perimeter */}
      {HEX_NODES.map((deg) => {
        const rad = (deg * Math.PI) / 180;
        const cx = 230 + Math.cos(rad) * 184;
        const cy = 230 + Math.sin(rad) * 184;
        return (
          <g key={deg} transform={`translate(${String(cx)}, ${String(cy)})`}>
            <circle
              r="5.5"
              fill={light ? 'rgba(251,250,246,0.9)' : 'rgba(20,18,21,0.8)'}
              className="stroke-foreground"
              strokeOpacity={light ? 0.32 : 0.3}
              strokeWidth="1"
            />
            <circle r="1.4" className="fill-foreground" fillOpacity={light ? 0.6 : 0.55} />
          </g>
        );
      })}

      {/* Inner notched gear ring & dashed orbital ring */}
      <circle
        cx="230"
        cy="230"
        r="134"
        fill="none"
        className="stroke-foreground"
        strokeOpacity="0.16"
        strokeWidth="1"
        strokeDasharray="10 6"
      />
      <circle
        cx="230"
        cy="230"
        r="104"
        fill="none"
        className="stroke-foreground"
        strokeOpacity="0.12"
        strokeWidth="1"
        strokeDasharray="3 5"
      />
    </svg>
  );
}

/** Fixed 9-o'clock ember arc, target reticle and micro label (does not rotate). */
function DialMarker({ theme }: { theme: 'dark' | 'light' }) {
  const light = theme === 'light';
  return (
    <svg
      viewBox="0 0 460 460"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <path
        d="M 21 182 A 212 212 0 0 0 21 278"
        fill="none"
        className="stroke-ember"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.92"
      />
      <g transform="translate(56, 230)">
        <circle
          r="11"
          className="fill-ember stroke-ember"
          fillOpacity={light ? 0.1 : 0.12}
          strokeWidth="1.25"
        />
        <circle r="3" className="fill-ember" />
      </g>
      <line
        x1="12"
        y1="230"
        x2="38"
        y2="230"
        className="stroke-foreground"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      <text
        x="130"
        y="328"
        className="fill-foreground"
        fillOpacity={light ? 0.45 : 0.42}
        fontSize="10"
        letterSpacing="2.4"
        fontFamily="Geist Mono, ui-monospace, monospace"
      >
        § · NAV
      </text>
    </svg>
  );
}

/** Round avatar: the account picture, or the first letter when there is none (or it fails to load). */
export function UserAvatar({
  me,
  size,
  failed,
  onFail,
}: {
  me: Me;
  size: number;
  failed: boolean;
  onFail?: () => void;
}) {
  const initial = (me.name?.trim() || me.email || '?').charAt(0).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="flex size-[30px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-ember-light/45 bg-ember/18 text-[12px] font-semibold text-ember-light"
    >
      {me.avatarUrl && !failed ? (
        <img
          src={me.avatarUrl}
          alt=""
          width={size}
          height={size}
          referrerPolicy="no-referrer"
          onError={onFail}
          className="block size-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}

export function MenuBarsGlyph() {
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

export function TriangleGlyph() {
  return (
    <svg width="13" height="13" viewBox="0 0 16 16" className="fill-ember" aria-hidden="true">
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

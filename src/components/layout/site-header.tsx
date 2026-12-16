'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import type { Session } from '@/lib/session';
import { BrandMark } from './brand-mark';
import { MenuBarsGlyph, RotaryNav, TriangleGlyph, UserAvatar, type NavItem } from './rotary-nav';
import { HomeSection, Routes, routeTo } from '@/lib/routes';

/** Frosted round control of the header (account pill, sign-in pill, menu trigger). */
const chrome =
  'pointer-events-auto inline-flex items-center rounded-full border border-white/13 bg-ink/72 text-foreground shadow-[0_10px_28px_rgba(0,0,0,0.34),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[22px] backdrop-saturate-[145%] transition-[border-color,background,transform] duration-200 ease-[ease]';

/**
 * Floating two-corner header (brand left, account + dial trigger right) that
 * expands into a full-screen smoked-glass blur with a rotary navigation dial.
 * `theme="light"` is the paper variant used inside `.theme-paper`. `backToSite`
 * (the sign-in pages) is a larger, quieter header that scrolls with the page,
 * with a "← Back to site" link in place of the account and sign-in pills.
 */
export function SiteHeader({
  path,
  session,
  theme = 'dark',
  backToSite = false,
}: {
  path: string;
  session: Session;
  theme?: 'dark' | 'light';
  backToSite?: boolean;
}) {
  const signedIn = session.state === 'signed-in' ? session.me : null;

  const items = useMemo<NavItem[]>(
    () => [
      { code: '01', href: Routes.Home, label: 'Home', match: Routes.Home },
      { code: '02', href: Routes.Features, label: 'Features', match: Routes.Features },
      { code: '03', href: routeTo(Routes.Home, HomeSection.Servers), label: 'Servers' },
      { code: '04', href: routeTo(Routes.Home, HomeSection.Databases), label: 'Databases' },
      { code: '05', href: Routes.Pricing, label: 'Pricing', match: Routes.Pricing },
      { code: '06', href: Routes.Docs, label: 'Docs', match: Routes.Docs },
      signedIn
        ? { code: '07', href: Routes.Account, label: 'Account', match: Routes.Account }
        : { code: '07', href: Routes.Login, label: 'Sign in', match: Routes.Login },
    ],
    [signedIn]
  );

  const [open, setOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [path]);

  useEffect(() => {
    setAvatarFailed(false);
  }, [signedIn?.avatarUrl]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <header
        className={cn(
          'pointer-events-none z-60',
          backToSite
            ? 'relative px-[clamp(20px,4vw,56px)] py-[26px] lg:py-[clamp(10px,2.4vh,26px)]'
            : 'sticky top-0 px-[clamp(14px,2vw,28px)] py-4'
        )}
      >
        <nav aria-label="Main" className="flex w-full items-center justify-between gap-3">
          <Link
            href={Routes.Home}
            onClick={close}
            className={cn(
              'pointer-events-auto inline-flex h-[46px] items-center gap-2.5 px-1 text-foreground transition-opacity duration-200 ease-[ease] hover:text-foreground hover:opacity-85',
              backToSite && 'h-12 px-0'
            )}
          >
            <BrandMark size={backToSite ? 28 : 24} />
            <span
              className={cn(
                'text-[17px] font-semibold tracking-[-0.025em] text-foreground',
                backToSite && 'text-[21px] tracking-[-0.02em] max-[360px]:text-[17px]'
              )}
            >
              stackroost
            </span>
          </Link>

          <div
            className={cn('flex items-center gap-2.5', backToSite && 'gap-[22px] lte-560:gap-3')}
          >
            {backToSite ? (
              <Link
                href={Routes.Home}
                onClick={close}
                className="pointer-events-auto border-b border-foreground/45 pb-0.5 text-[15px] whitespace-nowrap text-foreground hover:border-ember-light hover:text-ember-light"
              >
                ← Back to site
              </Link>
            ) : signedIn ? (
              <Link
                href={Routes.Account}
                aria-label={`Account (${signedIn.name?.trim() || signedIn.email})`}
                onClick={close}
                className={cn(
                  chrome,
                  'h-[46px] gap-2 py-1 pr-3.5 pl-1.5 text-[14px] font-medium hover:border-white/24 hover:text-foreground'
                )}
              >
                <UserAvatar
                  me={signedIn}
                  size={30}
                  failed={avatarFailed}
                  onFail={() => setAvatarFailed(true)}
                />
                <span className="text-foreground">You</span>
              </Link>
            ) : (
              <Link
                href={Routes.Login}
                onClick={close}
                className={cn(
                  chrome,
                  'h-[46px] px-4 text-[14px] font-medium text-muted-foreground hover:border-white/24 hover:text-foreground lte-760:hidden'
                )}
              >
                Sign in
              </Link>
            )}

            <button
              type="button"
              aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={open}
              aria-controls="rotary-nav-overlay"
              onClick={() => setOpen((o) => !o)}
              className={cn(
                chrome,
                'size-[46px] cursor-pointer justify-center p-0 hover:border-white/28 hover:bg-[rgba(30,26,32,0.85)]',
                'paper:border-ink/16 paper:bg-paper-card/85 paper:shadow-[0_8px_22px_rgba(20,18,21,0.08),inset_0_1px_0_rgba(255,255,255,0.7)] paper:hover:border-ink/34 paper:hover:bg-paper-card',
                backToSite &&
                  'size-12 shrink-0 border-foreground/20 bg-transparent shadow-none backdrop-blur-none backdrop-saturate-100 hover:border-foreground/50 hover:bg-transparent',
                open &&
                  'border-ember/45 hover:border-ember/45 paper:border-ember/55 paper:hover:border-ember/55'
              )}
            >
              {open ? <TriangleGlyph /> : <MenuBarsGlyph />}
            </button>
          </div>
        </nav>
      </header>

      {open && (
        <RotaryNav
          items={items}
          path={path}
          theme={theme}
          signedIn={signedIn}
          avatarFailed={avatarFailed}
          onClose={close}
        />
      )}
    </>
  );
}

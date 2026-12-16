'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { api, safeReturnTo } from '@/lib/api';
import { AuthEyebrow, AuthShell } from './auth-shell';
import { bigPill, errorMessage } from './sign-in-page';
import { Routes } from '@/lib/routes';

/** One completion per token: React's development double-run must not spend the link twice. */
const completions = new Map<string, Promise<{ returnTo: string }>>();
const complete = (token: string) => {
  let p = completions.get(token);
  if (!p) {
    p = api<{ returnTo: string }>('/v1/auth/email/complete', { body: { token } });
    completions.set(token, p);
  }
  return p;
};

const title = 'm-0 text-[56px] leading-none font-semibold tracking-[-0.04em]';
const serif = 'font-serif text-[64px] font-normal italic';
const body = 'm-0 text-[17px] leading-[1.55] text-muted-foreground';

/** `/login/email#token=…`: the link from the sign-in email. The token is POSTed, so a mail scanner's GET can't spend it. */
export function EmailLinkPage() {
  const [error, setError] = useState<string | null>(null);
  const tokenRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (tokenRef.current === undefined) {
      tokenRef.current = new URLSearchParams(window.location.hash.slice(1)).get('token');
    }
    const token = tokenRef.current;
    if (!token) {
      setError(
        'This sign-in link is incomplete. Open it straight from the email, or ask for a new one.'
      );
      return;
    }
    // Keep the token out of history and screenshots.
    window.history.replaceState(null, '', window.location.pathname);
    let live = true;
    complete(token).then(
      // A full load, so every part of the site sees the new session.
      ({ returnTo }) => window.location.replace(safeReturnTo(returnTo)),
      (e: unknown) => live && setError(errorMessage(e))
    );
    return () => {
      live = false;
    };
  }, []);

  return (
    <AuthShell>
      <AuthEyebrow>Account · Sign in</AuthEyebrow>
      {error ? (
        <>
          <h1 className={title}>
            That link <span className={serif}>didn’t work.</span>
          </h1>
          <p role="alert" className={body}>
            {error}
          </p>
          <Button asChild size="none" className={bigPill}>
            <Link href={Routes.Login}>
              Get a new sign-in link <span aria-hidden="true">→</span>
            </Link>
          </Button>
        </>
      ) : (
        <>
          <h1 className={title}>
            Signing you <span className={serif}>in…</span>
          </h1>
          <p role="status" className={body}>
            One moment while we check your link.
          </p>
        </>
      )}
    </AuthShell>
  );
}

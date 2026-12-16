'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ApiError, api, signInPath } from '@/lib/api';
import { appCallbackUrl, connectPath, parseConnectRequest } from '@/lib/connectApp';
import { useSession } from '@/lib/session';
import { AuthEyebrow, AuthShell } from './auth-shell';
import { authLink, bigPill, errorMessage } from './sign-in-page';
import { Routes } from '@/lib/routes';

const title = 'm-0 text-[56px] leading-none font-semibold tracking-[-0.04em]';
const serif = 'font-serif text-[64px] font-normal italic';
const body = 'm-0 text-[17px] leading-[1.55] text-muted-foreground';

/**
 * `/connect`: the browser half of "Continue with Google" in the Mac app. Signs in (or registers) if
 * needed, asks before connecting, then hands a short-lived code to the app waiting on this Mac. The
 * app sends the browser back here with `?status=done` or `?status=failed`.
 */
export function ConnectAppPage() {
  return (
    <AuthShell>
      <AuthEyebrow>Stackroost for Mac</AuthEyebrow>
      <Suspense fallback={<Checking />}>
        <ConnectApp />
      </Suspense>
    </AuthShell>
  );
}

function ConnectApp() {
  const params = useSearchParams();
  const status = params.get('status');
  const request = parseConnectRequest(params);
  const session = useSession();
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<{ message: string; needsPlan: boolean } | null>(null);

  const signInFirst = !status && request && session.state === 'anonymous';
  const returnTo = request ? connectPath(request) : Routes.Account;
  useEffect(() => {
    if (signInFirst) window.location.replace(signInPath(returnTo));
  }, [signInFirst, returnTo]);

  if (status === 'done') {
    return (
      <Message heading={<>You’re <span className={serif}>in.</span></>}>
        Stackroost is unlocked on this Mac. You can close this tab and go back to the app.
      </Message>
    );
  }
  if (status === 'failed') {
    return (
      <Message alert heading={<>That didn’t <span className={serif}>work.</span></>}>
        Stackroost couldn’t finish signing in. Go back to the app to see why, then try again.
      </Message>
    );
  }
  if (!request) {
    return (
      <Message alert heading={<>Start from <span className={serif}>the app.</span></>}>
        Open Stackroost on your Mac and choose “Continue with Google” there.
      </Message>
    );
  }
  if (session.state !== 'signed-in') return <Checking />;

  const connect = async () => {
    setConnecting(true);
    setError(null);
    try {
      const { code } = await api<{ code: string }>('/v1/account/app-code', {
        body: { codeChallenge: request.challenge },
      });
      window.location.replace(appCallbackUrl(request, code));
    } catch (e) {
      setError({
        message: errorMessage(e),
        needsPlan: e instanceof ApiError && e.code === 'NO_SUBSCRIPTION',
      });
      setConnecting(false);
    }
  };

  const switchAccount = async () => {
    try {
      await api('/v1/auth/logout', { method: 'POST' });
      window.location.replace(signInPath(returnTo));
    } catch (e) {
      setError({ message: errorMessage(e), needsPlan: false });
    }
  };

  return (
    <>
      <h1 className={title}>
        Connect <span className={serif}>this Mac?</span>
      </h1>
      <p className={body}>
        The Stackroost app on this Mac will use the plan of{' '}
        <b className="font-semibold text-foreground">{session.me.email}</b>. Only continue if you just
        clicked “Continue with Google” in the app.
      </p>
      {error && (
        <p role="alert" className="m-0 text-[15px] leading-[1.5] text-destructive">
          {error.message}{' '}
          {error.needsPlan && (
            <Link href={Routes.Pricing} className={`text-foreground ${authLink}`}>
              See plans
            </Link>
          )}
        </p>
      )}
      <Button size="none" className={bigPill} disabled={connecting} onClick={() => void connect()}>
        {connecting ? (
          'Connecting…'
        ) : (
          <>
            Connect this Mac <span aria-hidden="true">→</span>
          </>
        )}
      </Button>
      <button
        type="button"
        onClick={() => void switchAccount()}
        className={`cursor-pointer self-start border-0 bg-none p-0 text-[14px] font-medium text-foreground ${authLink}`}
      >
        Use a different account
      </button>
    </>
  );
}

function Checking() {
  return (
    <Message heading={<>One <span className={serif}>moment…</span></>}>Checking your account.</Message>
  );
}

function Message({
  heading,
  alert,
  children,
}: {
  heading: ReactNode;
  alert?: boolean;
  children: ReactNode;
}) {
  return (
    <>
      <h1 className={title}>{heading}</h1>
      <p role={alert ? 'alert' : 'status'} className={body}>
        {children}
      </p>
    </>
  );
}

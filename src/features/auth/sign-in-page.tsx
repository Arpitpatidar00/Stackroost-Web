'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ApiError, api, safeReturnTo, signInUrl } from '@/lib/api';
import { useSession, type Session } from '@/lib/session';
import { cn } from '@/lib/utils';
import { AuthEyebrow, AuthShell } from './auth-shell';
import type { InkRiderHandle } from './ink-rider';
import { Routes } from '@/lib/routes';

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const errorMessage = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';

/** Underlined text link of the sign-in pages (colour set where it is used). */
export const authLink =
  'border-b border-foreground/45 pb-0.5 hover:border-ember-light hover:text-ember-light';

/** The big light pill: submit, and "Get a new sign-in link". */
export const bigPill =
  'mt-1.5 flex h-14 gap-2.5 border-0 whitespace-normal text-[16px] transition-[background] duration-200 not-disabled:hover:bg-white';

/** `/login`: Google or an emailed sign-in link, then back to `?returnTo=`. Also where a failed Google sign-in lands (`?error=`). */
export function SignInPage({ session: providedSession }: { session?: Session }) {
  return (
    <Suspense
      fallback={
        <AuthShell>
          <AuthEyebrow>Account · Sign in</AuthEyebrow>
        </AuthShell>
      }
    >
      <SignInContent providedSession={providedSession} />
    </Suspense>
  );
}

function SignInContent({ providedSession }: { providedSession?: Session }) {
  const router = useRouter();
  const params = useSearchParams();
  const fallbackSession = useSession();
  const session = providedSession ?? fallbackSession;
  const returnTo = safeReturnTo(params.get('returnTo'));
  const googleError = params.get('error');

  // Already signed in: nothing to do here.
  useEffect(() => {
    if (session.state === 'signed-in') router.replace(returnTo);
  }, [session.state, returnTo, router]);

  const [email, setEmail] = useState('');
  const [state, setState] = useState<
    { step: 'form'; error: string | null } | { step: 'sending' } | { step: 'sent'; to: string }
  >({ step: 'form', error: null });

  // An email typed before the page finished loading is in the field, but React never saw those
  // keystrokes: keep it, or the next render would empty the field and the form would send nothing.
  const emailField = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const typed = emailField.current?.value;
    if (typed) setEmail(typed);
  }, []);

  // The rider in the painting answers the form.
  const rider = useRef<InkRiderHandle>(null);
  const calm = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(calm.current), []);

  const type = (value: string) => {
    setEmail(value);
    rider.current?.burst();
    if (state.step !== 'sending') setState({ step: 'form', error: null });
  };

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const to = email.trim().toLowerCase();
    if (!EMAIL_SHAPE.test(to)) {
      rider.current?.rear();
      setState({ step: 'form', error: 'Enter your email address, like you@example.com.' });
      return;
    }
    setState({ step: 'sending' });
    try {
      await api('/v1/auth/email', { body: { email: to, returnTo } });
      setState({ step: 'sent', to });
      rider.current?.setGallop(true);
      clearTimeout(calm.current);
      calm.current = setTimeout(() => rider.current?.setGallop(false), 2400);
    } catch (err) {
      setState({ step: 'form', error: errorMessage(err) });
    }
  };

  const formError = state.step === 'form' ? state.error : null;

  return (
    <AuthShell riderRef={rider}>
      <AuthEyebrow>Account · Sign in</AuthEyebrow>
      <div className="relative">
        <h1 className="m-0 text-[76px] leading-[0.95] font-semibold tracking-[-0.045em] lg:text-[clamp(48px,7.5vh,76px)]">
          Welcome
          <br />
          <span className="relative inline-block font-serif text-[92px] font-normal tracking-[-0.02em] italic lg:text-[clamp(58px,9.1vh,92px)]">
            back.
            <BrushUnderline />
          </span>
        </h1>
        <p className="mt-[34px] mb-0 lg:mt-[clamp(14px,2.8vh,34px)] max-w-[400px] text-[17px] leading-[1.55] text-muted-foreground">
          Saddle up. Sign in to manage your licence, your Macs and billing.
        </p>
      </div>

      {googleError && (
        <Banner title={googleError === 'cancelled' ? 'Sign-in cancelled' : 'Sign-in didn’t work'}>
          {googleError === 'cancelled'
            ? 'You closed Google sign-in before it finished. Try again whenever you’re ready.'
            : 'Something went wrong while signing you in with Google. Please try again, or use your email instead.'}
        </Banner>
      )}

      <div className="flex flex-col gap-3.5 lg:gap-[clamp(8px,1.5vh,14px)]">
        <GoogleButton returnTo={returnTo} onAttention={(on) => rider.current?.setGallop(on)} />
        <div className="my-2 flex items-center gap-3.5 text-[13px] text-faint lg:my-0">
          <span className="h-px flex-1 bg-foreground/16" />
          or with email
          <span className="h-px flex-1 bg-foreground/16" />
        </div>
        <form
          onSubmit={(e) => void send(e)}
          noValidate
          className="flex flex-col gap-3.5 lg:gap-[clamp(8px,1.5vh,14px)]"
        >
          <Label
            htmlFor="email"
            className="font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase"
          >
            Email
          </Label>
          <Input
            id="email"
            ref={emailField}
            variant="underline"
            type="email"
            name="email"
            placeholder="you@example.com"
            autoComplete="email"
            value={email}
            onChange={(e) => type(e.target.value)}
            aria-invalid={formError ? true : undefined}
            aria-describedby={formError ? 'email-error' : undefined}
            maxLength={254}
          />
          {formError && (
            <p
              id="email-error"
              role="alert"
              className="m-0 flex items-center gap-2 text-[14px] text-[#ff8a80]"
            >
              <StatusIcon>
                <circle cx="12" cy="12" r="10" />
                <path d="M12 8v4" />
                <path d="M12 16h.01" />
              </StatusIcon>
              {formError}
            </p>
          )}
          <Button
            type="submit"
            size="none"
            disabled={state.step === 'sending'}
            // The design kept the browser's own button padding here.
            className={cn(bigPill, '[padding:revert] lg:h-[clamp(44px,6vh,56px)]')}
          >
            {state.step === 'sending' ? (
              'Sending…'
            ) : (
              <>
                Email me a sign-in link <span aria-hidden="true">→</span>
              </>
            )}
          </Button>
          {state.step === 'sent' && (
            <p role="status" className="m-0 flex items-center gap-2 text-[14px] text-success">
              <StatusIcon>
                <path d="M20 6 9 17l-5-5" />
              </StatusIcon>
              <span className="min-w-0 break-words">
                Link sent to {state.to}. Check your inbox.
              </span>
            </p>
          )}
        </form>
      </div>

      <div className="flex flex-col gap-4 lg:gap-[clamp(8px,1.6vh,16px)]">
        <p className="m-0 text-[14px] text-muted-foreground">
          New to Stackroost?{' '}
          <Link href={Routes.Pricing} className={`font-medium text-foreground ${authLink}`}>
            Pick a plan
          </Link>{' '}
          — then sign in with the same email.
        </p>
        <div className="flex items-start gap-3 border-t border-dashed border-foreground/18 pt-4 lg:pt-[clamp(8px,1.6vh,16px)]">
          <KeyIcon />
          <span className="text-[14px] leading-[1.5] text-muted-foreground">
            <b className="font-semibold text-foreground">Looking for your licence key?</b> It’s in
            your account after you sign in, and in the email we sent when you subscribed.
          </span>
        </div>
        <p className="m-0 text-[12px] text-faint">
          By continuing you agree to the{' '}
          <Link href={Routes.Terms} className={`text-muted-foreground ${authLink}`}>
            Terms
          </Link>{' '}
          and{' '}
          <Link href={Routes.Privacy} className={`text-muted-foreground ${authLink}`}>
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </AuthShell>
  );
}

function Banner({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-1 rounded-r-[12px] border-l-[3px] border-ember bg-ember/8 px-[18px] py-3.5"
    >
      <b className="text-[15px] font-semibold">{title}</b>
      <span className="text-[14px] leading-[1.5] text-muted-foreground">{children}</span>
    </div>
  );
}

function GoogleButton({
  returnTo,
  onAttention,
}: {
  returnTo: string;
  /** The pointer or keyboard focus arrives (true) or leaves (false). */
  onAttention: (on: boolean) => void;
}) {
  return (
    <a
      href={signInUrl(returnTo)}
      onClick={(e) => e.stopPropagation()}
      onMouseEnter={() => onAttention(true)}
      onMouseLeave={() => onAttention(false)}
      onFocus={() => onAttention(true)}
      onBlur={() => onAttention(false)}
      className="flex h-[61px] items-center lg:h-[clamp(46px,6.5vh,61px)] justify-center gap-3 rounded-full border-[1.5px] border-foreground/30 bg-[#1c191d] text-[16px] font-medium text-foreground transition-[background-color,border-color] duration-200 ease-[ease] hover:border-foreground/75 hover:bg-[#242025] hover:text-foreground focus-visible:border-foreground/75 focus-visible:bg-[#242025]"
    >
      <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
        <path
          fill="#FFC107"
          d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
        />
        <path
          fill="#FF3D00"
          d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
        />
        <path
          fill="#4CAF50"
          d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"
        />
        <path
          fill="#1976D2"
          d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"
        />
      </svg>
      Continue with Google
    </a>
  );
}

function BrushUnderline() {
  return (
    <svg
      viewBox="0 0 300 40"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute top-[calc(100%-0.02em)] left-[-0.065em] h-[0.24em] w-[2.13em] overflow-visible"
    >
      <path
        d="M4 26 C 70 14, 150 10, 296 18"
        fill="none"
        stroke="#e2600f"
        strokeWidth="9"
        strokeLinecap="round"
        filter="url(#brush)"
        opacity="0.9"
      />
    </svg>
  );
}

function KeyIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="mt-0.5 shrink-0 stroke-foreground"
    >
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  );
}

function StatusIcon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      {children}
    </svg>
  );
}

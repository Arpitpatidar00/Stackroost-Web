'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react';
import { Footer } from '../components/Footer';
import { ApiError, api, safeReturnTo, signInUrl } from '../lib/api';
import { useSession, type Session } from '../lib/session';
import '../styles/signin.css';

const INK = '#141215';
const BODY = '#4E4943';
const MUTED = '#6E6862';
const FAINT = '#8A847C';
const EMBER = '#E2600F';
const DANGER = '#B3261E';

const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const errorMessage = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';

/** `/login`: Google or an emailed sign-in link, then back to `?returnTo=`. Also where a failed Google sign-in lands (`?error=`). */
export function SignInPage({ session: providedSession }: { session?: Session }) {
  return (
    <Suspense
      fallback={
        <Shell>
          <Eyebrow>Account · Sign in</Eyebrow>
        </Shell>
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

  const send = async (e: FormEvent) => {
    e.preventDefault();
    const to = email.trim().toLowerCase();
    if (!EMAIL_SHAPE.test(to)) {
      setState({ step: 'form', error: 'Enter your email address, like you@example.com.' });
      return;
    }
    setState({ step: 'sending' });
    try {
      await api('/v1/auth/email', { body: { email: to, returnTo } });
      setState({ step: 'sent', to });
    } catch (err) {
      setState({ step: 'form', error: errorMessage(err) });
    }
  };

  const formError = state.step === 'form' ? state.error : null;

  return (
    <Shell>
      <Eyebrow>Account · Sign in</Eyebrow>
      <div style={{ position: 'relative' }}>
        <h1
          className="hero-title"
          style={{
            margin: 0,
            fontSize: 76,
            lineHeight: 0.95,
            fontWeight: 600,
            letterSpacing: '-0.045em',
          }}
        >
          Welcome
          <br />
          <span
            className="serif"
            style={{ fontStyle: 'italic', fontSize: 88, letterSpacing: '-0.02em' }}
          >
            back.
          </span>
        </h1>
        <BrushUnderline />
        <p
          style={{ margin: '26px 0 0', fontSize: 17, lineHeight: 1.55, color: BODY, maxWidth: 380 }}
        >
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

      {state.step === 'sent' ? (
        <div
          role="status"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            padding: '22px 24px',
            borderRadius: 20,
            background: '#FBFAF6',
            border: `1.5px solid ${INK}`,
            boxShadow: `4px 4px 0 ${INK}`,
          }}
        >
          <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <MailIcon />
            <b style={{ fontSize: 18, fontWeight: 600 }}>Check your inbox</b>
          </span>
          <p style={{ margin: 0, fontSize: 15, lineHeight: 1.55, color: BODY }}>
            We sent a sign-in link to <b style={{ color: INK, fontWeight: 600 }}>{state.to}</b>. It
            works once and expires in 15 minutes. Nothing there? Check spam, or ask for another.
          </p>
          <button
            type="button"
            onClick={() => setState({ step: 'form', error: null })}
            className="ink-link"
            style={{
              alignSelf: 'flex-start',
              padding: '0 0 1px',
              border: 'none',
              borderBottom: '1px solid rgba(20,18,21,0.35)',
              background: 'none',
              font: 'inherit',
              fontSize: 14,
              fontWeight: 500,
              color: INK,
              cursor: 'pointer',
            }}
          >
            Use a different email
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <GoogleButton returnTo={returnTo} />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              color: FAINT,
              fontSize: 13,
              margin: '8px 0',
            }}
          >
            <span style={{ flex: 1, height: 1, background: 'rgba(20,18,21,0.22)' }} />
            or with email
            <span style={{ flex: 1, height: 1, background: 'rgba(20,18,21,0.22)' }} />
          </div>
          <form
            onSubmit={(e) => void send(e)}
            noValidate
            style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
          >
            <label
              htmlFor="email"
              className="mono"
              style={{
                fontSize: 11,
                letterSpacing: '0.12em',
                textTransform: 'uppercase',
                color: MUTED,
              }}
            >
              Email
            </label>
            <input
              id="email"
              className="field"
              type="email"
              name="email"
              placeholder="you@example.com"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={formError ? true : undefined}
              aria-describedby={formError ? 'email-error' : undefined}
              maxLength={254}
            />
            {formError && (
              <p
                id="email-error"
                role="alert"
                style={{ margin: 0, fontSize: 14, lineHeight: 1.5, color: DANGER }}
              >
                {formError}
              </p>
            )}
            <button type="submit" className="pbtn" disabled={state.step === 'sending'} style={PILL}>
              {state.step === 'sending' ? (
                'Sending…'
              ) : (
                <>
                  Email me a sign-in link <span aria-hidden="true">→</span>
                </>
              )}
            </button>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <p style={{ margin: 0, fontSize: 14, color: BODY }}>
          New to Stackroost?{' '}
          <Link href="/pricing" className="ink-link" style={{ fontWeight: 500 }}>
            Pick a plan
          </Link>{' '}
          — then sign in with the same email.
        </p>
        <div
          style={{
            display: 'flex',
            gap: 12,
            alignItems: 'flex-start',
            padding: '14px 0 0',
            borderTop: '1px dashed rgba(20,18,21,0.25)',
          }}
        >
          <KeyIcon />
          <span style={{ fontSize: 14, lineHeight: 1.5, color: BODY }}>
            <b style={{ fontWeight: 600, color: INK }}>Looking for your licence key?</b> It’s in
            your account after you sign in, and in the email we sent when you subscribed.
          </span>
        </div>
        <p style={{ margin: 0, fontSize: 12, color: FAINT }}>
          By continuing you agree to the{' '}
          <Link href="/#resources" className="ink-link" style={{ color: BODY }}>
            Terms
          </Link>{' '}
          and{' '}
          <Link href="/#resources" className="ink-link" style={{ color: BODY }}>
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </Shell>
  );
}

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
      setError('This sign-in link is incomplete. Open it straight from the email, or ask for a new one.');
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
    <Shell>
      <Eyebrow>Account · Sign in</Eyebrow>
      {error ? (
        <>
          <h1
            style={{
              margin: 0,
              fontSize: 56,
              lineHeight: 1,
              fontWeight: 600,
              letterSpacing: '-0.04em',
            }}
          >
            That link{' '}
            <span className="serif" style={{ fontStyle: 'italic', fontSize: 64 }}>
              didn’t work.
            </span>
          </h1>
          <p role="alert" style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: BODY }}>
            {error}
          </p>
          <Link href="/login" className="pbtn" style={{ ...PILL, color: '#EDE9E0' }}>
            Get a new sign-in link <span aria-hidden="true">→</span>
          </Link>
        </>
      ) : (
        <>
          <h1
            style={{
              margin: 0,
              fontSize: 56,
              lineHeight: 1,
              fontWeight: 600,
              letterSpacing: '-0.04em',
            }}
          >
            Signing you{' '}
            <span className="serif" style={{ fontStyle: 'italic', fontSize: 64 }}>
              in…
            </span>
          </h1>
          <p role="status" style={{ margin: 0, fontSize: 17, lineHeight: 1.55, color: BODY }}>
            One moment while we check your link.
          </p>
        </>
      )}
    </Shell>
  );
}

const PILL: CSSProperties = {
  marginTop: 6,
  height: 56,
  borderRadius: 9999,
  border: 'none',
  background: INK,
  color: '#EDE9E0',
  fontFamily: 'inherit',
  fontSize: 16,
  fontWeight: 500,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 10,
};

/** The design's page: light top bar, the form on the left, the ink rider on the right, the paper footer. */
function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="signin">
      <InkFilters />
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: 0.35,
          mixBlendMode: 'multiply',
          backgroundImage: 'radial-gradient(rgba(20,18,21,0.10) 0.6px, transparent 0.7px)',
          backgroundSize: '3px 3px',
        }}
      />
      <a href="#main" className="sr-only skip-link">
        Skip to content
      </a>
      <TopBar />
      <main
        id="main"
        style={{
          position: 'relative',
          zIndex: 2,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'stretch',
          minHeight: 'min(820px, calc(100vh - 100px))',
          padding: '0 clamp(24px, 4vw, 64px)',
        }}
      >
        <section
          style={{
            flex: '1 1 460px',
            minWidth: 0,
            display: 'flex',
            alignItems: 'center',
            padding: '24px 0 64px',
          }}
        >
          <div
            style={{
              width: 'min(440px, 100%)',
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
              marginLeft: 'clamp(0px, 4vw, 72px)',
            }}
          >
            {children}
          </div>
        </section>
        <Rider />
      </main>
      <Footer theme="light" />
    </div>
  );
}

function TopBar() {
  return (
    <header
      style={{
        position: 'relative',
        zIndex: 3,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        padding: '28px clamp(24px, 4vw, 64px)',
      }}
    >
      <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <Mark size={28} />
        <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: '-0.02em' }}>stackroost</span>
      </Link>
      <nav
        className="topnav"
        aria-label="Site"
        style={{ display: 'flex', alignItems: 'center', gap: 28, fontSize: 14 }}
      >
        <Link href="/features" className="muted-link hide-xs">
          Features
        </Link>
        <Link href="/pricing" className="muted-link hide-xs">
          Pricing
        </Link>
        <Link href="/" className="ink-link">
          ← Back to site
        </Link>
      </nav>
    </header>
  );
}

const FLECKS: [string, string, number, number, number, number, number, number][] = [
  // left, top, width, height, dx, dy, duration (s), delay (s)
  ['24%', '34%', 6, 6, -90, -40, 2.6, 0],
  ['22%', '44%', 4, 4, -130, 10, 2.2, 0.7],
  ['28%', '58%', 5, 5, -110, 30, 3, 1.2],
  ['34%', '80%', 7, 4, -70, 18, 1.8, 0.3],
  ['46%', '84%', 5, 3, -90, 10, 2, 1],
  ['30%', '26%', 3, 3, -100, -60, 2.8, 1.6],
];

const RIDER_MASK =
  'linear-gradient(to right, #000 0%, #000 82%, transparent 100%), linear-gradient(to bottom, transparent 0%, #000 6%, #000 90%, transparent 100%)';

function Rider() {
  return (
    <section
      className="art"
      aria-label="Ink painting of a rider on a galloping horse"
      style={{
        flex: '1 1 520px',
        minWidth: 0,
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          right: '17%',
          top: '12%',
          width: 130,
          height: 130,
          borderRadius: 9999,
          background: EMBER,
          opacity: 0.9,
        }}
      />
      <div
        className="rider"
        style={{
          position: 'relative',
          mixBlendMode: 'multiply',
          width: 'min(520px, 90%)',
          aspectRatio: '2 / 3',
          maxHeight: 800,
        }}
      >
        <img
          src="/signin-rider.jpg"
          alt=""
          width={896}
          height={1344}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            WebkitMaskImage: RIDER_MASK,
            WebkitMaskComposite: 'source-in',
            maskImage: RIDER_MASK,
            maskComposite: 'intersect',
          }}
        />
      </div>
      <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        {FLECKS.map(([left, top, w, h, dx, dy, t, dl]) => (
          <span
            key={`${left}${top}`}
            className="fleck"
            style={
              {
                left,
                top,
                width: w,
                height: h,
                '--dx': `${String(dx)}px`,
                '--dy': `${String(dy)}px`,
                '--t': `${String(t)}s`,
                '--dl': `${String(dl)}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div
        className="mono"
        style={{
          position: 'absolute',
          right: '2%',
          bottom: 36,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 6,
          fontSize: 11,
          letterSpacing: '0.14em',
          textTransform: 'uppercase',
          color: MUTED,
        }}
      >
        <span>No. 02 — The ride home</span>
        <span style={{ color: INK }}>Your servers. Your stack. Your Mac.</span>
      </div>
    </section>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <div
      className="mono"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontSize: 12,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: MUTED,
      }}
    >
      <span style={{ width: 28, height: 1, background: INK }} />
      {children}
    </div>
  );
}

function Banner({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="alert"
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: '14px 18px',
        borderLeft: `3px solid ${EMBER}`,
        background: 'rgba(226,96,15,0.08)',
        borderRadius: '0 12px 12px 0',
      }}
    >
      <b style={{ fontSize: 15, fontWeight: 600 }}>{title}</b>
      <span style={{ fontSize: 14, lineHeight: 1.5, color: BODY }}>{children}</span>
    </div>
  );
}

function GoogleButton({ returnTo }: { returnTo: string }) {
  return (
    <a
      href={signInUrl(returnTo)}
      className="gbtn"
      onClick={(e) => e.stopPropagation()}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        height: 58,
        borderRadius: 9999,
        background: '#FBFAF6',
        border: `1.5px solid ${INK}`,
        fontSize: 16,
        fontWeight: 500,
        boxShadow: `4px 4px 0 ${INK}`,
      }}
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
      className="brush-under"
      style={{
        position: 'absolute',
        left: -4,
        top: 156,
        width: 190,
        height: 22,
        overflow: 'visible',
      }}
    >
      <path
        d="M4 26 C 70 14, 150 10, 296 18"
        fill="none"
        stroke={EMBER}
        strokeWidth="9"
        strokeLinecap="round"
        filter="url(#brush)"
        opacity="0.85"
      />
    </svg>
  );
}

function InkFilters() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <filter id="brush" x="-10%" y="-40%" width="120%" height="180%">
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
    </svg>
  );
}

function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Stackroost">
      <rect x="16" y="80" width="88" height="18" rx="9" fill={INK} fillOpacity="0.45" />
      <rect x="28" y="57" width="64" height="18" rx="9" fill={INK} fillOpacity="0.72" />
      <rect x="40" y="34" width="40" height="18" rx="9" fill={INK} />
      <circle cx="60" cy="16" r="8" fill={EMBER} />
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
      stroke={INK}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ flexShrink: 0, marginTop: 2 }}
    >
      <circle cx="7.5" cy="15.5" r="5.5" />
      <path d="m21 2-9.6 9.6" />
      <path d="m15.5 7.5 3 3L22 7l-3-3" />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke={EMBER}
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
    </svg>
  );
}

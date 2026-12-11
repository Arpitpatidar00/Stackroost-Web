'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { api, signInPath } from '../../lib/api';
import type { AppContract } from '../../lib/adminTypes';
import { useSession, type Session } from '../../lib/session';
import { AccountsSection } from './AccountsSection';
import { AppUpdatesSection } from './AppUpdatesSection';
import { AuditSection } from './AuditSection';
import { CouponsSection } from './CouponsSection';
import { OverviewSection } from './OverviewSection';
import { PlansSection } from './PlansSection';
import { SubscriptionsSection } from './SubscriptionsSection';
import { toProblem, type Problem } from './ui';

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'plans', label: 'Plans' },
  { id: 'coupons', label: 'Coupons' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'accounts', label: 'Accounts' },
  { id: 'updates', label: 'App updates' },
  { id: 'audit', label: 'Audit log' },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];

/** `#accounts/acc_1` → { section: 'accounts', arg: 'acc_1' }. Unknown → overview. */
function readHash(): { section: SectionId; arg: string | null } {
  const [head = '', arg] = decodeURIComponent(window.location.hash.slice(1)).split('/');
  const section = SECTIONS.find((s) => s.id === head)?.id ?? 'overview';
  return { section, arg: arg || null };
}

/**
 * Admin panel over stackroost-backend `/v1/admin`. The API is the authority
 * (admin role from the database + a sign-in younger than 12 h); this page only
 * mirrors that so non-admins see a clear message instead of failing calls.
 */
export function AdminPage({ session: provided }: { session?: Session }) {
  const fallback = useSession();
  const session = provided ?? fallback;
  if (session.state === 'loading') return <Centered>Loading…</Centered>;
  if (session.state === 'anonymous') return <SignInRedirect />;
  if (session.me.role !== 'admin')
    return (
      <Centered>
        <strong style={{ color: '#F4F1EC', fontSize: 20 }}>Admins only</strong>
        <span>
          {session.me.email} isn’t an admin. <a href="/account">Go to your account</a>.
        </span>
      </Centered>
    );
  return <AdminGate meId={session.me.id} email={session.me.email} />;
}

/** One probe before showing the panel: an old sign-in gets a clear "sign in again" first. */
function AdminGate({ meId, email }: { meId: string; email: string }) {
  const [probe, setProbe] = useState<'checking' | 'ok' | Problem>('checking');
  useEffect(() => {
    api<AppContract>('/v1/admin/catalogue').then(
      () => setProbe('ok'),
      (e: unknown) => setProbe(toProblem(e))
    );
  }, []);
  if (probe === 'checking') return <Centered>Checking admin access…</Centered>;
  if (probe !== 'ok')
    return (
      <Centered>
        <strong style={{ color: '#F4F1EC', fontSize: 20 }}>
          {probe.code === 'REAUTH_REQUIRED' ? 'Confirm it’s you' : 'Admin unavailable'}
        </strong>
        <span>{probe.message}</span>
        {probe.code === 'REAUTH_REQUIRED' && (
          <a className="btn btn-light" href={signInPath('/admin')}>
            Sign in again
          </a>
        )}
      </Centered>
    );
  return <AdminView meId={meId} email={email} />;
}

function AdminView({ meId, email }: { meId: string; email: string }) {
  const [{ section, arg }, setRoute] = useState<{ section: SectionId; arg: string | null }>({
    section: 'overview',
    arg: null,
  });

  useEffect(() => {
    const sync = () => setRoute(readHash());
    sync();
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const go = (id: SectionId, sub: string | null = null) => {
    window.location.hash = sub ? `${id}/${encodeURIComponent(sub)}` : id;
  };

  return (
    <div className="app-page admin">
      <section className="wrap" style={{ paddingTop: 140, paddingBottom: 32 }}>
        <p className="eb">Admin</p>
        <h1 className="h2">Stackroost console.</h1>
        <p className="sub" style={{ marginTop: 10 }}>
          Signed in as {email}. Every change here is recorded in the audit log.
        </p>
      </section>
      <div
        className="wrap"
        style={{ paddingBottom: 96, display: 'flex', flexWrap: 'wrap', gap: 28, alignItems: 'flex-start' }}
      >
        <nav
          aria-label="Admin"
          className="side glass"
          style={{
            flex: '1 1 200px',
            maxWidth: 230,
            borderRadius: 28,
            padding: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={s.id === section ? 'true' : undefined}>
              {s.label}
            </a>
          ))}
        </nav>
        <main style={{ flex: '999 1 600px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {section === 'overview' && <OverviewSection />}
          {section === 'plans' && <PlansSection />}
          {section === 'coupons' && <CouponsSection />}
          {section === 'subscriptions' && (
            <SubscriptionsSection onOpenAccount={(id) => go('accounts', id)} />
          )}
          {section === 'accounts' && (
            <AccountsSection openId={arg} meId={meId} onOpen={(id) => go('accounts', id)} />
          )}
          {section === 'updates' && <AppUpdatesSection />}
          {section === 'audit' && <AuditSection meId={meId} />}
        </main>
      </div>
    </div>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <div
      className="app-page"
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        color: '#A8A3A0',
        padding: '140px 24px 24px',
        textAlign: 'center',
      }}
    >
      {children}
    </div>
  );
}

function SignInRedirect() {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    router.replace(signInPath('/admin' + window.location.hash));
  }, [router]);
  return <Centered>Taking you to sign in…</Centered>;
}

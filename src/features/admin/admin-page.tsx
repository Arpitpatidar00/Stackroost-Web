'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Container,
  Eyebrow,
  SectionHeading,
  SideNav,
  sideNavItem,
  Centered,
} from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { api, signInPath } from '@/lib/api';
import type { AppContract } from '@/lib/adminTypes';
import { useSession, type Session } from '@/lib/session';
import { AccountsSection } from './accounts-section';
import { AppUpdatesSection } from './app-updates-section';
import { AuditSection } from './audit-section';
import { CouponsSection } from './coupons-section';
import { OverviewSection } from './overview-section';
import { PlansSection } from './plans-section';
import { SubscriptionsSection } from './subscriptions-section';
import { toProblem, type Problem } from './ui';
import { Routes } from '@/lib/routes';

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
  if (session.state === 'loading') return <AdminCentered>Loading…</AdminCentered>;
  if (session.state === 'anonymous') return <SignInRedirect />;
  if (session.me.role !== 'admin')
    return (
      <AdminCentered>
        <strong className="text-[20px] text-foreground">Admins only</strong>
        <span>
          {session.me.email} isn’t an admin. <a href={Routes.Account}>Go to your account</a>.
        </span>
      </AdminCentered>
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
  if (probe === 'checking') return <AdminCentered>Checking admin access…</AdminCentered>;
  if (probe !== 'ok')
    return (
      <AdminCentered>
        <strong className="text-[20px] text-foreground">
          {probe.code === 'REAUTH_REQUIRED' ? 'Confirm it’s you' : 'Admin unavailable'}
        </strong>
        <span>{probe.message}</span>
        {probe.code === 'REAUTH_REQUIRED' && (
          <Button asChild>
            <a href={signInPath(Routes.Admin)}>Sign in again</a>
          </Button>
        )}
      </AdminCentered>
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
    <div>
      <Container asChild className="pt-[140px] pb-8">
        <section>
          <Eyebrow>Admin</Eyebrow>
          <SectionHeading asChild>
            <h1>Stackroost console.</h1>
          </SectionHeading>
          <p className="mt-2.5 mb-[1em] text-[13px] text-muted-foreground">
            Signed in as {email}. Every change here is recorded in the audit log.
          </p>
        </section>
      </Container>
      <Container className="flex flex-wrap items-start gap-7 pb-24">
        <SideNav aria-label="Admin" className="max-w-[230px] flex-[1_1_200px]">
          {SECTIONS.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={s.id === section ? 'true' : undefined}
              className={sideNavItem}
            >
              {s.label}
            </a>
          ))}
        </SideNav>
        <main className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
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
      </Container>
    </div>
  );
}

function AdminCentered({ children }: { children: ReactNode }) {
  return <Centered className="min-h-[60vh] px-6 pt-[140px] pb-6">{children}</Centered>;
}

function SignInRedirect() {
  const router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (done.current) return;
    done.current = true;
    router.replace(signInPath(Routes.Admin + window.location.hash));
  }, [router]);
  return <AdminCentered>Taking you to sign in…</AdminCentered>;
}

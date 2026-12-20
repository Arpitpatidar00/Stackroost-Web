'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { ICONS, Icon } from '@/components/shared/icon';
import {
  Container,
  Eyebrow,
  ModuleChip,
  ModuleIcon,
  Muted,
  SectionHeading,
  SideNav,
  sideNavItem,
} from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ApiError, api, signInPath } from '@/lib/api';
import { longDate, money } from '@/lib/format';
import { MODULES, includesModule, unlocksEverything } from '@/lib/modules';
import { findPrice } from '@/lib/plans';
import { resetSession, useSession, type Session } from '@/lib/session';
import type { AccountOverview, Catalogue, Device, Me } from '@/lib/types';
import { cn } from '@/lib/utils';
import { BillingCard, type InvoicesState } from './billing-card';
import { KeyPreview, KeyReveal } from './licence-key';
import { MacsCard } from './macs-card';
import { AccountAvatar, AccountCentered, Notice, PortalButton } from './parts';
import {
  AccountSection,
  DocsSection,
  Routes,
  routeTo,
} from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';

const errorMessage = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';

/** After checkout the plan arrives by webhook: poll briefly so it shows up without a reload. */
const WELCOME_POLL_MS = 3_000;
const WELCOME_POLL_TRIES = 20;

type Tone = 'success' | 'danger' | 'muted';

const STATUS: Record<string, { label: string; tone: Tone }> = {
  active: { label: 'Active', tone: 'success' },
  trialing: { label: 'Trial', tone: 'success' },
  past_due: { label: 'Payment failing', tone: 'danger' },
  paused: { label: 'Paused', tone: 'muted' },
  canceled: { label: 'Ended', tone: 'muted' },
};

/** Status pill colours on the light plan card. */
const ON_GLOW: Record<Tone, string> = {
  success: 'bg-[rgba(17,97,46,0.14)] text-[#11612e]',
  danger: 'bg-[rgba(158,27,32,0.12)] text-[#9e1b20]',
  muted: 'bg-ink/8 text-ink-soft',
};

const STATUS_DOT: Record<Tone, string> = {
  success: 'bg-success',
  danger: 'bg-destructive',
  muted: 'bg-muted-foreground',
};

/** The sidebar sections, in navigation order. */
const SECTIONS = [
  { id: AccountSection.Overview, label: 'Subscription', icon: ICONS.pulse },
  { id: AccountSection.Macs, label: 'Macs', icon: ICONS.servers },
  { id: AccountSection.Billing, label: 'Billing', icon: ICONS.archive },
  { id: AccountSection.Licence, label: 'Licence key', icon: ICONS.key },
] as const;

function readAccountHash(): AccountSection {
  const id = decodeURIComponent(window.location.hash.slice(1));
  return SECTIONS.find((s) => s.id === id)?.id ?? AccountSection.Overview;
}

type Dialog = { kind: 'remove'; device: Device } | { kind: 'rotate' } | { kind: 'delete' } | null;

/** `/account`: plan, Macs, licence key and billing for the signed-in account. */
export function AccountPage({ session: providedSession }: { session?: Session }) {
  const fallbackSession = useSession();
  const session = providedSession ?? fallbackSession;
  if (session.state === 'loading') return <AccountCentered>Loading your account…</AccountCentered>;
  if (session.state === 'anonymous') return <SignInRedirect />;
  return <AccountView me={session.me} />;
}

function AccountView({ me }: { me: Me['account'] }) {
  const isAdmin = me.role === 'admin';
  const [overview, setOverview] = useState<AccountOverview | null>(null);
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [invoicesState, setInvoicesState] = useState<InvoicesState>({ state: 'loading' });
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<AccountSection>(AccountSection.Overview);
  const [welcome] = useState(() => new URLSearchParams(location.search).has('welcome'));
  const [notice, setNotice] = useState<string | null>(() => {
    const params = new URLSearchParams(location.search);
    if (params.has('welcome'))
      return 'Thanks for subscribing! Your plan shows here within a few seconds, and your licence key is on its way to your inbox.';
    if (params.has('changed')) return 'Your plan change is saved.';
    return null;
  });
  const [actionError, setActionError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [newKey, setNewKey] = useState<string | null>(null);

  const refresh = useCallback(
    () =>
      api<AccountOverview>('/v1/account').then(
        (o) => {
          setOverview(o);
          setLoadError(null);
          return o;
        },
        (e: unknown) => {
          setLoadError(errorMessage(e));
          return null;
        }
      ),
    []
  );

  // Keep the active section in sync with direct hash links (/account#billing) and browser navigation,
  // without scrolling the viewport.
  useEffect(() => {
    const sync = () => setActiveSection(readAccountHash());
    sync();
    window.addEventListener('hashchange', sync);
    window.addEventListener('popstate', sync);
    return () => {
      window.removeEventListener('hashchange', sync);
      window.removeEventListener('popstate', sync);
    };
  }, []);

  const selectSection = useCallback((id: AccountSection) => {
    setActiveSection(id);
    if (window.location.hash) {
      window.history.replaceState(null, '', Routes.Account);
    }
  }, []);

  useEffect(() => {
    let live = true;
    void refresh();
    api<Catalogue>('/v1/plans').then((c) => live && setCatalogue(c), () => undefined);
    api<Extract<InvoicesState, { state: 'ready' }>['data']>('/v1/billing/invoices').then(
      (data) => live && setInvoicesState({ state: 'ready', data }),
      () => live && setInvoicesState({ state: 'error' })
    );
    if (location.search) history.replaceState(null, '', Routes.Account + location.hash);
    return () => {
      live = false;
    };
  }, [refresh]);

  // Fresh from checkout: wait for the webhook to grant the plan.
  const awaitingPlan = welcome && overview !== null && overview.plan === null;
  useEffect(() => {
    if (!awaitingPlan) return;
    let tries = 0;
    const timer = window.setInterval(() => {
      tries += 1;
      if (tries >= WELCOME_POLL_TRIES) window.clearInterval(timer);
      void refresh();
    }, WELCOME_POLL_MS);
    return () => window.clearInterval(timer);
  }, [awaitingPlan, refresh]);

  const run = async (key: string, action: () => Promise<void>) => {
    setBusy(key);
    setActionError(null);
    try {
      await action();
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const openPortal = () =>
    run('portal', async () => {
      const { url } = await api<{ url: string }>('/v1/billing/portal', { method: 'POST' });
      location.assign(url);
    });

  const keepPlan = () =>
    run('keep', async () => {
      await api('/v1/billing/subscription/change', { method: 'DELETE' });
      setNotice('You are keeping your current plan.');
      await refresh();
    });

  const signOut = () =>
    run('signout', async () => {
      await api('/v1/auth/logout', { method: 'POST' });
      resetSession();
      location.assign(Routes.Home);
    });

  const confirmDialog = async () => {
    if (!dialog) return;
    setBusy('dialog');
    setDialogError(null);
    try {
      if (dialog.kind === 'remove') {
        await api(`/v1/account/devices/${encodeURIComponent(dialog.device.id)}`, {
          method: 'DELETE',
        });
        await refresh();
      } else if (dialog.kind === 'rotate') {
        const { licenseKey } = await api<{ licenseKey: string }>('/v1/account/license/rotate', {
          method: 'POST',
        });
        setNewKey(licenseKey);
        await refresh();
      } else {
        await api('/v1/account', { method: 'DELETE' });
        resetSession();
        location.assign(Routes.Home);
        return;
      }
      setDialog(null);
    } catch (e) {
      setDialogError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

  const includedModules = useMemo(
    () => (overview?.plan ? MODULES.filter((m) => includesModule(overview.plan!.modules, m)) : []),
    [overview?.plan]
  );

  if (!overview) {
    return loadError ? (
      <AccountCentered>
        <span role="alert">{loadError}</span>
        <Button type="button" variant="outline" onClick={() => void refresh()}>
          Try again
        </Button>
      </AccountCentered>
    ) : (
      <AccountCentered>Loading your account…</AccountCentered>
    );
  }

  const { subscription, license, plan } = overview;
  const priced =
    subscription && catalogue ? findPrice(catalogue.plans, subscription.priceId) : null;
  const pendingName = subscription?.pendingPlanChange
    ? (catalogue?.plans.find((p) => p.key === subscription.pendingPlanChange?.plan)?.name ??
      subscription.pendingPlanChange.plan)
    : null;
  const ending = subscription?.scheduledChange?.action === 'cancel';
  const status = subscription
    ? (STATUS[subscription.status] ?? { label: subscription.status, tone: 'muted' as const })
    : null;
  const live = Boolean(subscription && subscription.status !== 'canceled');
  const displayName = me.name?.trim() || overview.email;

  return (
    <div>
      <Container asChild>
        <section className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pt-10 pb-8">
          <div className="flex flex-[1_1_420px] flex-col gap-2">
            <Eyebrow>Account</Eyebrow>
            <SectionHeading asChild>
              <h1>Your account.</h1>
            </SectionHeading>
            <p className="m-0 text-[15px] text-muted-foreground">
              Signed in as <span className="text-foreground">{overview.email}</span>
            </p>
          </div>
          <Button asChild variant="line" size="pill">
            <DownloadLink>
              <Icon svg={ICONS.download} size={16} />
              Download Stackroost
            </DownloadLink>
          </Button>
        </section>
      </Container>

      <Container className="flex flex-wrap items-start gap-7 pb-24">
        <SideNav
          aria-label="Account"
          className="max-w-[260px] flex-[1_1_230px] min-[761px]:sticky min-[761px]:top-[92px]"
        >
          <div className="mb-1 flex items-center gap-3 border-b border-white/8 px-2.5 pt-1.5 pb-3 lte-760:hidden">
            <AccountAvatar me={me} />
            <div className="min-w-0 flex-1">
              <div className="truncate text-[14px] font-semibold text-foreground">
                {displayName}
              </div>
              <div className="truncate text-[12px] text-muted-foreground">{overview.email}</div>
            </div>
          </div>

          {SECTIONS.map((s) => {
            const active = s.id === activeSection;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => selectSection(s.id)}
                aria-current={active ? 'true' : undefined}
                className={cn(sideNavItem, 'justify-between transition-colors duration-150')}
              >
                <span className="flex items-center gap-2.5">
                  <Icon svg={s.icon} size={16} />
                  <span>{s.label}</span>
                </span>
                {s.id === AccountSection.Overview && status && (
                  <span
                    aria-hidden="true"
                    className={cn('size-2 rounded-full lte-760:hidden', STATUS_DOT[status.tone])}
                  />
                )}
                {s.id === AccountSection.Macs && license && (
                  <span className="rounded-full bg-white/8 px-2 py-0.5 font-mono text-[11px] text-muted-foreground lte-760:hidden">
                    {license.devices.length}/{license.maxDevices}
                  </span>
                )}
                {s.id === AccountSection.Licence && license?.status === 'revoked' && (
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-destructive lte-760:hidden"
                  />
                )}
              </button>
            );
          })}

          {isAdmin && (
            <Link href={Routes.Admin} className={sideNavItem}>
              <Icon svg={ICONS.lock} size={16} />
              Admin
            </Link>
          )}
          <Separator className="mx-2 my-1.5 lte-760:hidden" />
          <button
            type="button"
            onClick={() => void signOut()}
            disabled={busy === 'signout'}
            className={sideNavItem}
          >
            <Icon svg={ICONS.logout} size={16} />
            {busy === 'signout' ? 'Signing out…' : 'Sign out'}
          </button>
        </SideNav>

        <main className="flex min-w-0 flex-[999_1_600px] flex-col gap-5">
          {notice && <Notice onDismiss={() => setNotice(null)}>{notice}</Notice>}
          {actionError && (
            <Notice tone="danger" onDismiss={() => setActionError(null)}>
              {actionError}
            </Notice>
          )}
          {subscription?.paymentFailing && (
            <Notice
              tone="danger"
              action={
                <PortalButton
                  busy={busy === 'portal'}
                  onClick={openPortal}
                  label="Update payment method"
                />
              }
            >
              Your last payment didn't go through. Paddle will retry; update your card to keep your
              modules on.
            </Notice>
          )}
          {ending && subscription && (
            <Notice
              action={
                <PortalButton
                  busy={busy === 'portal'}
                  onClick={openPortal}
                  label="Manage billing"
                />
              }
            >
              Your plan ends on{' '}
              {subscription.scheduledChange?.effectiveAt
                ? longDate(subscription.scheduledChange.effectiveAt)
                : 'the end of this billing period'}
              .
            </Notice>
          )}
          {pendingName && subscription?.pendingPlanChange && (
            <Notice
              action={
                <Button
                  type="button"
                  variant="line"
                  size="pill"
                  className="h-10"
                  onClick={() => void keepPlan()}
                  disabled={busy === 'keep'}
                >
                  {busy === 'keep' ? 'Working…' : 'Keep my plan'}
                </Button>
              }
            >
              Switching to {pendingName}
              {subscription.pendingPlanChange.effectiveAt
                ? ` on ${longDate(subscription.pendingPlanChange.effectiveAt)}`
                : ' at the end of this billing period'}
              .
            </Notice>
          )}

          {activeSection === AccountSection.Overview && (
            <OverviewPanel
              plan={plan}
              subscription={subscription}
              license={license}
              priced={priced}
              status={status}
              ending={ending}
              live={live}
              invoicesState={invoicesState}
              includedModules={includedModules}
              portalBusy={busy === 'portal'}
              onPortal={openPortal}
              onSelectSection={selectSection}
              onDeleteAccount={() => openDialog(setDialog, setDialogError, { kind: 'delete' })}
            />
          )}

          {activeSection === AccountSection.Macs && (
            <MacsCard
              license={license}
              onRemove={(device) =>
                openDialog(setDialog, setDialogError, { kind: 'remove', device })
              }
              onOpenLicence={() => selectSection(AccountSection.Licence)}
            />
          )}

          {activeSection === AccountSection.Billing && (
            <BillingCard
              invoicesState={invoicesState}
              hasSubscription={subscription !== null}
              portalBusy={busy === 'portal'}
              onPortal={() => void openPortal()}
            />
          )}

          {activeSection === AccountSection.Licence && (
            <LicenceCard
              license={license}
              newKey={newKey}
              onReplace={() => openDialog(setDialog, setDialogError, { kind: 'rotate' })}
            />
          )}
        </main>
      </Container>

      <ConfirmDialog
        open={dialog !== null}
        title={
          dialog?.kind === 'remove'
            ? `Deactivate ${dialog.device.name}?`
            : dialog?.kind === 'rotate'
              ? 'Replace your licence key?'
              : 'Delete your account?'
        }
        confirmLabel={
          dialog?.kind === 'remove'
            ? 'Deactivate'
            : dialog?.kind === 'rotate'
              ? 'Replace key'
              : 'Delete account'
        }
        danger={dialog?.kind !== 'rotate'}
        typeToConfirm={dialog?.kind === 'delete' ? 'delete' : undefined}
        busy={busy === 'dialog'}
        error={dialogError}
        onConfirm={() => void confirmDialog()}
        onClose={() => setDialog(null)}
      >
        {dialog?.kind === 'remove' && (
          <p className="m-0">
            This frees its seat. Stackroost on that Mac locks its modules until it is activated
            again.
          </p>
        )}
        {dialog?.kind === 'rotate' && (
          <p className="m-0">
            You get a new key, shown once and emailed to you. The old key stops working for new
            activations; Macs that are already activated keep working.
          </p>
        )}
        {dialog?.kind === 'delete' && (
          <p className="m-0">
            Your subscription is cancelled immediately with no refund for the rest of the period,
            your licence stops working on every Mac, and you are signed out everywhere. This can’t
            be undone.
          </p>
        )}
      </ConfirmDialog>
    </div>
  );
}

function OverviewPanel({
  plan,
  subscription,
  license,
  priced,
  status,
  ending,
  live,
  invoicesState,
  includedModules,
  portalBusy,
  onPortal,
  onSelectSection,
  onDeleteAccount,
}: {
  plan: AccountOverview['plan'];
  subscription: AccountOverview['subscription'];
  license: AccountOverview['license'];
  priced: ReturnType<typeof findPrice>;
  status: { label: string; tone: Tone } | null;
  ending: boolean;
  live: boolean;
  invoicesState: InvoicesState;
  includedModules: typeof MODULES;
  portalBusy: boolean;
  onPortal: () => void;
  onSelectSection: (id: AccountSection) => void;
  onDeleteAccount: () => void;
}) {
  const devices = license?.devices ?? [];
  const maxDevices = license?.maxDevices ?? 0;
  const card = invoicesState.state === 'ready' ? invoicesState.data.card : null;
  const latestInvoice = invoicesState.state === 'ready' ? invoicesState.data.invoices[0] : null;

  return (
    <section
      data-account-section={AccountSection.Overview}
      aria-label="Your plan"
      className="flex flex-col gap-5"
    >
      <div className="flex flex-wrap items-end gap-6 overflow-hidden rounded-[32px] bg-glow p-[clamp(24px,4vw,38px)] text-ink">
        <div className="flex flex-[1_1_320px] flex-col gap-3">
          <div className="flex items-center gap-2.5">
            <img src="/app-icon.svg" alt="" className="size-[48px] max-w-none" />
            <span className="text-[15px] font-medium text-ink-soft">Your plan</span>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="m-0 text-[length:clamp(34px,4.8vw,50px)] leading-none font-semibold tracking-[-0.035em]">
              {plan?.name ?? priced?.plan.name ?? 'No plan yet'}
            </h2>
            {status && (
              <span
                className={cn(
                  'rounded-full px-3 py-[5px] text-[13px] font-semibold',
                  ON_GLOW[status.tone]
                )}
              >
                {status.label}
              </span>
            )}
          </div>
          <span className="text-[16px] text-ink-soft">
            {subscription ? (
              <SubscriptionLine
                priced={priced}
                subscription={subscription}
                ending={ending}
                everything={plan ? unlocksEverything(plan.modules) : false}
              />
            ) : plan ? (
              'Free during launch. No card, nothing to renew.'
            ) : (
              'Pick a plan to turn on Stackroost’s modules.'
            )}
          </span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button asChild variant="ink" size="pill">
            <Link href={Routes.Pricing}>{live ? 'Change plan' : 'See plans'}</Link>
          </Button>
          {subscription && (
            <Button
              type="button"
              variant="frost"
              size="pill"
              onClick={() => void onPortal()}
              disabled={portalBusy}
            >
              {portalBusy ? 'Opening…' : 'Manage billing'}
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(220px,100%),1fr))] gap-4">
        <Card className="justify-between gap-3.5 p-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[14px] font-medium text-muted-foreground">
                <Icon svg={ICONS.servers} size={15} className="text-ember-light" />
                Macs
              </span>
              {license && (
                <span className="font-mono text-[12px] text-muted-foreground">
                  {devices.length} of {maxDevices} seats in use
                </span>
              )}
            </div>
            {license ? (
              <>
                <Progress aria-label="Mac seats used" value={devices.length} max={maxDevices} />
                <p className="m-0 text-[14px] text-foreground">
                  {devices.length > 0
                    ? devices.length === 1
                      ? devices[0].name
                      : `${devices[0].name} + ${devices.length - 1} more`
                    : 'No Macs activated yet.'}
                </p>
              </>
            ) : (
              <Muted className="text-[14px]">Available once you subscribe.</Muted>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelectSection(AccountSection.Macs)}
            className="w-fit cursor-pointer border-none bg-transparent p-0 text-[13px] font-medium text-ember-light hover:underline"
          >
            Manage Macs ›
          </button>
        </Card>

        <Card className="justify-between gap-3.5 p-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[14px] font-medium text-muted-foreground">
                <Icon svg={ICONS.key} size={15} className="text-ember-light" />
                Licence key
              </span>
              {license?.status === 'revoked' && <Badge variant="destructive">Revoked</Badge>}
            </div>
            {license ? (
              <div className="truncate rounded-[12px] border border-white/10 bg-white/4 px-3 py-2 font-mono text-[13px] tracking-[0.04em]">
                {license.keyPreview}
              </div>
            ) : (
              <Muted className="text-[14px]">Emailed as soon as you subscribe.</Muted>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelectSection(AccountSection.Licence)}
            className="w-fit cursor-pointer border-none bg-transparent p-0 text-[13px] font-medium text-ember-light hover:underline"
          >
            Manage key ›
          </button>
        </Card>

        <Card className="justify-between gap-3.5 p-6">
          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[14px] font-medium text-muted-foreground">
                <Icon svg={ICONS.archive} size={15} className="text-ember-light" />
                Billing
              </span>
              {card && (
                <span className="rounded-[6px] bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase text-muted-foreground">
                  {card.brand.replace(/_/g, ' ')} {card.last4}
                </span>
              )}
            </div>
            <div className="text-[14px] text-foreground">
              {invoicesState.state === 'loading' ? (
                <Muted className="text-[14px]">Loading invoices…</Muted>
              ) : latestInvoice ? (
                <span>
                  Last invoice {money(Number(latestInvoice.amount), latestInvoice.currency)} ·{' '}
                  <Muted className="text-[13px]">{longDate(latestInvoice.billedAt)}</Muted>
                </span>
              ) : (
                <Muted className="text-[14px]">No invoices yet.</Muted>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectSection(AccountSection.Billing)}
            className="w-fit cursor-pointer border-none bg-transparent p-0 text-[13px] font-medium text-ember-light hover:underline"
          >
            View billing ›
          </button>
        </Card>
      </div>

      {plan && includedModules.length > 0 && (
        <Card className="gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CardTitle className="text-[17px]">Included modules</CardTitle>
              <Badge variant={unlocksEverything(plan.modules) ? 'warning' : 'muted'}>
                {unlocksEverything(plan.modules)
                  ? 'Every module'
                  : `${includedModules.length} modules`}
              </Badge>
            </div>
            <Link
              href={Routes.Features}
              className="text-[13px] font-medium text-ember-light hover:underline"
            >
              Browse features ›
            </Link>
          </div>
          <ul
            aria-label="Unlocked modules"
            className="m-0 flex list-none flex-wrap gap-2 p-0"
          >
            {includedModules.map((m) => (
              <li key={m.anchor}>
                <ModuleChip
                  href={routeTo(Routes.Features, m.anchor)}
                  icon={<ModuleIcon svg={m.icon} />}
                >
                  {m.label}
                </ModuleChip>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card
        plain
        className="flex-row flex-wrap items-center gap-4 border border-destructive/30 bg-destructive/[0.03] p-6"
      >
        <div className="flex flex-[1_1_300px] flex-col gap-1">
          <h2 className="m-0 text-[17px] font-semibold text-destructive">Delete account</h2>
          <Muted className="text-[14px]">
            Cancels your subscription now and removes your licence and billing history. Your local
            Stackroost data stays on your Macs.
          </Muted>
        </div>
        <Button type="button" variant="destructive" size="pill" onClick={onDeleteAccount}>
          Delete account…
        </Button>
      </Card>
    </section>
  );
}

function LicenceCard({
  license,
  newKey,
  onReplace,
}: {
  license: AccountOverview['license'];
  newKey: string | null;
  onReplace: () => void;
}) {
  return (
    <Card asChild className="gap-5">
      <section data-account-section={AccountSection.Licence} aria-label="Licence key">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2.5">
              <CardTitle>Licence key</CardTitle>
              {license && (
                <Badge variant={license.status === 'revoked' ? 'destructive' : 'success'}>
                  {license.status === 'revoked' ? 'Revoked' : 'Active'}
                </Badge>
              )}
            </div>
            <CardDescription>
              Use this key to activate Stackroost on up to {license?.maxDevices ?? 3} Macs.
            </CardDescription>
          </div>
          <Link
            href={routeTo(Routes.Docs, DocsSection.Licence)}
            className="text-[13px] font-medium text-ember-light hover:underline"
          >
            Activation guide ›
          </Link>
        </div>

        {license ? (
          newKey ? (
            <div className="flex flex-col gap-2.5">
              <KeyReveal licenseKey={newKey} />
              <Muted className="leading-[1.5]">
                Copy it now: for your security we only show it once. We also emailed it to you.
              </Muted>
            </div>
          ) : (
            <KeyPreview preview={license.keyPreview} onReplace={onReplace} />
          )
        ) : (
          <div className="rounded-[20px] border border-dashed border-white/12 bg-white/[0.02] p-5">
            <span className="text-[15px] leading-[1.5] text-muted-foreground">
              Your licence key is emailed to you as soon as you subscribe.
            </span>
          </div>
        )}

        <ol className="m-0 grid list-none gap-2.5 p-0 text-[14px] text-muted-foreground">
          {[
            'Open Stackroost › Settings › License.',
            'Paste the key. This Mac takes one seat.',
            'The plan is checked offline and renews in the background.',
          ].map((step, i) => (
            <li
              key={step}
              className="flex items-center gap-3 rounded-[14px] border border-white/6 bg-white/[0.02] px-4 py-3"
            >
              <span className="font-mono text-ember-light">0{i + 1}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>
    </Card>
  );
}

function openDialog(
  setDialog: (d: Dialog) => void,
  setError: (e: string | null) => void,
  d: Dialog
) {
  setError(null);
  setDialog(d);
}

function SubscriptionLine({
  priced,
  subscription,
  ending,
  everything,
}: {
  priced: ReturnType<typeof findPrice>;
  subscription: NonNullable<AccountOverview['subscription']>;
  ending: boolean;
  everything: boolean;
}) {
  const parts: string[] = [];
  if (priced)
    parts.push(
      `${money(priced.price.amountMinor, priced.price.currency)} per ${priced.price.interval}`
    );
  const end = subscription.currentPeriodEndsAt;
  if (subscription.status === 'canceled') parts.push('ended');
  else if (end) parts.push(`${ending ? 'ends' : 'renews'} on ${longDate(end)}`);
  if (everything && subscription.status !== 'canceled') parts.push('every module on');
  return <>{parts.join(' · ') || ' '}</>;
}

/** Signed out: off to the sign-in page, coming straight back here (and to the same section). */
function SignInRedirect() {
  const router = useRouter();
  const redirected = useRef(false);
  useEffect(() => {
    if (redirected.current) return;
    redirected.current = true;
    router.replace(
      signInPath(window.location.pathname + window.location.search + window.location.hash)
    );
  }, [router]);
  return <AccountCentered>Taking you to sign in…</AccountCentered>;
}

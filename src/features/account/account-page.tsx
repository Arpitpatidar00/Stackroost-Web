'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { ICONS, Icon } from '@/components/shared/icon';
import { Container, Eyebrow, Muted, SideNav, sideNavItem } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ApiError, api, signInPath } from '@/lib/api';
import { config } from '@/lib/config';
import { longDate, money } from '@/lib/format';
import { unlocksEverything } from '@/lib/modules';
import { findPrice } from '@/lib/plans';
import { resetSession, useSession, type Session } from '@/lib/session';
import type { AccountOverview, Catalogue, Device } from '@/lib/types';
import { cn } from '@/lib/utils';
import { BillingCard } from './billing-card';
import { KeyPreview, KeyReveal } from './licence-key';
import { MacsCard } from './macs-card';
import { AccountCentered, Notice, PortalButton } from './parts';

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

type Dialog = { kind: 'remove'; device: Device } | { kind: 'rotate' } | { kind: 'delete' } | null;

/** `/account`: plan, Macs, licence key and billing for the signed-in account. */
export function AccountPage({ session: providedSession }: { session?: Session }) {
  const fallbackSession = useSession();
  const session = providedSession ?? fallbackSession;
  if (session.state === 'loading') return <AccountCentered>Loading your account…</AccountCentered>;
  if (session.state === 'anonymous') return <SignInRedirect />;
  return <AccountView isAdmin={session.me.role === 'admin'} />;
}

function AccountView({ isAdmin }: { isAdmin: boolean }) {
  const [overview, setOverview] = useState<AccountOverview | null>(null);
  const [catalogue, setCatalogue] = useState<Catalogue | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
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

  useEffect(() => {
    void refresh();
    api<Catalogue>('/v1/plans').then(setCatalogue, () => undefined);
    if (location.search) history.replaceState(null, '', '/account' + location.hash);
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
      location.assign('/');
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
        location.assign('/');
        return;
      }
      setDialog(null);
    } catch (e) {
      setDialogError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  };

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
  const live = subscription && subscription.status !== 'canceled';

  return (
    <div>
      <Container asChild>
        <section className="flex flex-wrap items-end gap-x-8 gap-y-4 pt-16 pb-9">
          <div className="flex flex-[1_1_420px] flex-col gap-3">
            <Eyebrow>Account</Eyebrow>
            <h1 className="m-0 text-[length:clamp(40px,6vw,68px)] leading-[1.02] font-semibold tracking-[-0.035em]">
              Your subscription.
            </h1>
          </div>
          <Button asChild variant="line" size="pill">
            <a href={config.downloadUrl}>
              <Icon svg={ICONS.download} size={16} />
              Download Stackroost
            </a>
          </Button>
        </section>
      </Container>

      <Container className="flex flex-wrap items-start gap-7 pb-24">
        <SideNav aria-label="Account" className="max-w-[250px] flex-[1_1_220px]">
          <a href="#overview" aria-current="true" className={sideNavItem}>
            <Icon svg={ICONS.pulse} size={16} />
            Subscription
          </a>
          <a href="#macs" className={sideNavItem}>
            <Icon svg={ICONS.servers} size={16} />
            Macs
          </a>
          <a href="#billing" className={sideNavItem}>
            <Icon svg={ICONS.archive} size={16} />
            Billing
          </a>
          <a href="#licence" className={sideNavItem}>
            <Icon svg={ICONS.key} size={16} />
            Licence key
          </a>
          {isAdmin && (
            <Link href="/admin" className={sideNavItem}>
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

          <section
            id="overview"
            aria-label="Your plan"
            className="flex flex-wrap items-end gap-6 overflow-hidden rounded-[32px] bg-glow p-[clamp(24px,4vw,40px)] text-ink"
          >
            <div className="flex flex-[1_1_320px] flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <img src="/app-icon.svg" alt="" className="size-[52px] max-w-none" />
                <span className="text-[15px] font-medium text-ink-soft">Your plan</span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="m-0 text-[length:clamp(36px,5vw,52px)] leading-none font-semibold tracking-[-0.035em]">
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
                <Link href="/pricing">{live ? 'Change plan' : 'See plans'}</Link>
              </Button>
              {subscription && (
                <Button
                  type="button"
                  variant="frost"
                  size="pill"
                  onClick={() => void openPortal()}
                  disabled={busy === 'portal'}
                >
                  {busy === 'portal' ? 'Opening…' : 'Manage billing'}
                </Button>
              )}
            </div>
          </section>

          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-5">
            <MacsCard
              license={license}
              onRemove={(device) =>
                openDialog(setDialog, setDialogError, { kind: 'remove', device })
              }
            />

            <Card asChild>
              <section id="licence">
                <div className="flex items-center gap-3">
                  <CardTitle>Licence key</CardTitle>
                  {license?.status === 'revoked' && <Badge variant="destructive">Revoked</Badge>}
                </div>
                {license ? (
                  newKey ? (
                    <>
                      <KeyReveal licenseKey={newKey} />
                      <Muted className="leading-[1.5]">
                        Copy it now: for your security we only show it once. We also emailed it to
                        you.
                      </Muted>
                    </>
                  ) : (
                    <KeyPreview
                      preview={license.keyPreview}
                      onReplace={() => openDialog(setDialog, setDialogError, { kind: 'rotate' })}
                    />
                  )
                ) : (
                  <span className="text-[15px] leading-[1.5] text-muted-foreground">
                    Your licence key is emailed to you as soon as you subscribe.
                  </span>
                )}
                <ol className="m-0 flex list-none flex-col gap-2.5 p-0 text-[14px] text-muted-foreground">
                  {[
                    'Open Stackroost › Settings › License.',
                    'Paste the key. This Mac takes one seat.',
                    'The plan is checked offline and renews in the background.',
                  ].map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span className="font-mono text-ember-light">0{i + 1}</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </section>
            </Card>
          </div>

          <BillingCard
            hasSubscription={subscription !== null}
            portalBusy={busy === 'portal'}
            onPortal={() => void openPortal()}
          />

          <Card
            plain
            asChild
            className="flex-row flex-wrap items-center gap-4 border border-destructive/35"
          >
            <section>
              <div className="flex flex-[1_1_300px] flex-col gap-1">
                <h2 className="m-0 text-[17px] font-semibold text-destructive">Delete account</h2>
                <Muted className="text-[14px]">
                  Cancels your subscription now and removes your licence and billing history. Your
                  local Stackroost data stays on your Macs.
                </Muted>
              </div>
              <Button
                type="button"
                variant="destructive"
                size="pill"
                onClick={() => openDialog(setDialog, setDialogError, { kind: 'delete' })}
              >
                Delete account…
              </Button>
            </section>
          </Card>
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

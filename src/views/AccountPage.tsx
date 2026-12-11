'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { GLOW } from '../components/Glow';
import { ICONS, Icon } from '../components/Icon';
import { ApiError, api, signInPath } from '../lib/api';
import { config } from '../lib/config';
import { lastSeen, longDate, money } from '../lib/format';
import { unlocksEverything } from '../lib/modules';
import { findPrice } from '../lib/plans';
import { resetSession, useSession, type Session } from '../lib/session';
import type { AccountOverview, Catalogue, Device, Invoice, Invoices } from '../lib/types';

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

/** Status pill colours on the light plan card, as designed. */
const ON_GLOW: Record<Tone, { background: string; color: string }> = {
  success: { background: 'rgba(17,97,46,0.14)', color: '#11612E' },
  danger: { background: 'rgba(158,27,32,0.12)', color: '#9E1B20' },
  muted: { background: 'rgba(20,18,21,0.08)', color: '#3B3740' },
};

type Dialog = { kind: 'remove'; device: Device } | { kind: 'rotate' } | { kind: 'delete' } | null;

export function AccountPage({ session: providedSession }: { session?: Session }) {
  const fallbackSession = useSession();
  const session = providedSession ?? fallbackSession;
  if (session.state === 'loading') return <Centered>Loading your account…</Centered>;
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
      <Centered>
        <span role="alert">{loadError}</span>
        <button type="button" className="btn btn-outline" onClick={() => void refresh()}>
          Try again
        </button>
      </Centered>
    ) : (
      <Centered>Loading your account…</Centered>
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
    <div className="app-page">
      <section
        className="wrap"
        style={{
          paddingTop: 64,
          paddingBottom: 36,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '16px 32px',
          alignItems: 'flex-end',
        }}
      >
        <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: 12 }}>
          <p className="eb">Account</p>
          <h1
            style={{
              margin: 0,
              fontSize: 'clamp(40px, 6vw, 68px)',
              lineHeight: 1.02,
              fontWeight: 600,
              letterSpacing: '-0.035em',
            }}
          >
            Your subscription.
          </h1>
        </div>
        <a href={config.downloadUrl} className="pill p-line">
          <Icon svg={ICONS.download} size={16} />
          Download Stackroost
        </a>
      </section>

      <div
        className="wrap"
        style={{
          paddingBottom: 96,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 28,
          alignItems: 'flex-start',
        }}
      >
        <nav
          aria-label="Account"
          className="side glass"
          style={{
            flex: '1 1 220px',
            maxWidth: 250,
            borderRadius: 28,
            padding: 10,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <a href="#overview" aria-current="true">
            <Icon svg={ICONS.pulse} size={16} />
            Subscription
          </a>
          <a href="#macs">
            <Icon svg={ICONS.servers} size={16} />
            Macs
          </a>
          <a href="#billing">
            <Icon svg={ICONS.archive} size={16} />
            Billing
          </a>
          <a href="#licence">
            <Icon svg={ICONS.key} size={16} />
            Licence key
          </a>
          {isAdmin && (
            <Link href="/admin">
              <Icon svg={ICONS.lock} size={16} />
              Admin
            </Link>
          )}
          <div
            className="side-rule"
            style={{ height: 1, background: 'rgba(255,255,255,0.08)', margin: '6px 8px' }}
          />
          <button type="button" onClick={() => void signOut()} disabled={busy === 'signout'}>
            <Icon svg={ICONS.logout} size={16} />
            {busy === 'signout' ? 'Signing out…' : 'Sign out'}
          </button>
        </nav>

        <main
          style={{
            flex: '999 1 600px',
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
          }}
        >
          {notice && <Banner onDismiss={() => setNotice(null)}>{notice}</Banner>}
          {actionError && (
            <Banner tone="danger" onDismiss={() => setActionError(null)}>
              {actionError}
            </Banner>
          )}
          {subscription?.paymentFailing && (
            <Banner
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
            </Banner>
          )}
          {ending && subscription && (
            <Banner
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
            </Banner>
          )}
          {pendingName && subscription?.pendingPlanChange && (
            <Banner
              action={
                <button
                  type="button"
                  className="pill p-line"
                  style={{ height: 40 }}
                  onClick={() => void keepPlan()}
                  disabled={busy === 'keep'}
                >
                  {busy === 'keep' ? 'Working…' : 'Keep my plan'}
                </button>
              }
            >
              Switching to {pendingName}
              {subscription.pendingPlanChange.effectiveAt
                ? ` on ${longDate(subscription.pendingPlanChange.effectiveAt)}`
                : ' at the end of this billing period'}
              .
            </Banner>
          )}

          <section
            id="overview"
            aria-label="Your plan"
            style={{
              ...GLOW,
              borderRadius: 32,
              overflow: 'hidden',
              padding: 'clamp(24px, 4vw, 40px)',
              color: '#141215',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 24,
              alignItems: 'flex-end',
            }}
          >
            <div style={{ flex: '1 1 320px', display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img src="/app-icon.svg" alt="" style={{ width: 52, height: 52 }} />
                <span style={{ fontSize: 15, fontWeight: 500, color: '#3B3740' }}>Your plan</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 'clamp(36px, 5vw, 52px)',
                    fontWeight: 600,
                    letterSpacing: '-0.035em',
                    lineHeight: 1,
                  }}
                >
                  {plan?.name ?? priced?.plan.name ?? 'No plan yet'}
                </h2>
                {status && (
                  <span
                    style={{
                      padding: '5px 12px',
                      borderRadius: 9999,
                      fontSize: 13,
                      fontWeight: 600,
                      ...ON_GLOW[status.tone],
                    }}
                  >
                    {status.label}
                  </span>
                )}
              </div>
              <span style={{ fontSize: 16, color: '#3B3740' }}>
                {subscription ? (
                  <SubscriptionLine
                    priced={priced}
                    subscription={subscription}
                    ending={ending}
                    everything={plan ? unlocksEverything(plan.modules) : false}
                  />
                ) : (
                  'Pick a plan to turn on Stackroost’s modules.'
                )}
              </span>
            </div>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <Link href="/pricing" className="pill p-dark">
                {live ? 'Change plan' : 'See plans'}
              </Link>
              {subscription && (
                <button
                  type="button"
                  className="pill p-frost"
                  onClick={() => void openPortal()}
                  disabled={busy === 'portal'}
                >
                  {busy === 'portal' ? 'Opening…' : 'Manage billing'}
                </button>
              )}
            </div>
          </section>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))',
              gap: 20,
            }}
          >
            <Macs
              license={license}
              onRemove={(device) =>
                openDialog(setDialog, setDialogError, { kind: 'remove', device })
              }
            />

            <section id="licence" className="card glass">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <h2 className="ct" style={{ margin: 0 }}>
                  Licence key
                </h2>
                {license?.status === 'revoked' && (
                  <span className="badge badge-danger">Revoked</span>
                )}
              </div>
              {license ? (
                newKey ? (
                  <>
                    <KeyReveal licenseKey={newKey} />
                    <span className="sub" style={{ lineHeight: 1.5 }}>
                      Copy it now: for your security we only show it once. We also emailed it to
                      you.
                    </span>
                  </>
                ) : (
                  <KeyPreview
                    preview={license.keyPreview}
                    onReplace={() => openDialog(setDialog, setDialogError, { kind: 'rotate' })}
                  />
                )
              ) : (
                <span style={{ fontSize: 15, lineHeight: 1.5, color: '#A8A3A0' }}>
                  Your licence key is emailed to you as soon as you subscribe.
                </span>
              )}
              <ol
                style={{
                  margin: 0,
                  padding: 0,
                  listStyle: 'none',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 10,
                  fontSize: 14,
                  color: '#A8A3A0',
                }}
              >
                {[
                  'Open Stackroost › Settings › License.',
                  'Paste the key. This Mac takes one seat.',
                  'The plan is checked offline and renews in the background.',
                ].map((step, i) => (
                  <li key={step} style={{ display: 'flex', gap: 12 }}>
                    <span className="mono" style={{ color: '#FF8A47' }}>
                      0{i + 1}
                    </span>
                    {step}
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <Billing
            hasSubscription={subscription !== null}
            portalBusy={busy === 'portal'}
            onPortal={() => void openPortal()}
          />

          <section
            className="card"
            style={{
              border: '1px solid rgba(255,90,95,0.35)',
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 16,
            }}
          >
            <div style={{ flex: '1 1 300px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              <h2 style={{ margin: 0, fontSize: 17, fontWeight: 600, color: '#FF5A5F' }}>
                Delete account
              </h2>
              <span className="sub" style={{ fontSize: 14 }}>
                Cancels your subscription now and removes your licence and billing history. Your
                local Stackroost data stays on your Macs.
              </span>
            </div>
            <button
              type="button"
              className="pill p-danger"
              onClick={() => openDialog(setDialog, setDialogError, { kind: 'delete' })}
            >
              Delete account…
            </button>
          </section>
        </main>
      </div>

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
          <p style={{ margin: 0 }}>
            This frees its seat. Stackroost on that Mac locks its modules until it is activated
            again.
          </p>
        )}
        {dialog?.kind === 'rotate' && (
          <p style={{ margin: 0 }}>
            You get a new key, shown once and emailed to you. The old key stops working for new
            activations; Macs that are already activated keep working.
          </p>
        )}
        {dialog?.kind === 'delete' && (
          <p style={{ margin: 0 }}>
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

function Macs({
  license,
  onRemove,
}: {
  license: AccountOverview['license'];
  onRemove: (d: Device) => void;
}) {
  const devices = license?.devices ?? [];
  const max = license?.maxDevices ?? 0;
  const pct = max > 0 ? Math.min(100, Math.round((devices.length / max) * 100)) : 0;
  return (
    <section id="macs" className="card glass">
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
        <h2 className="ct" style={{ margin: 0 }}>
          Macs
        </h2>
        {license && (
          <span className="sub">
            {devices.length} of {max} seats in use
          </span>
        )}
      </div>
      {license && (
        <div
          role="progressbar"
          aria-label="Seats in use"
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={devices.length}
          style={{
            height: 8,
            borderRadius: 9999,
            background: 'rgba(255,255,255,0.07)',
            overflow: 'hidden',
          }}
        >
          <div style={{ width: `${String(pct)}%`, height: 8, background: '#FF7A2F' }} />
        </div>
      )}
      {devices.length === 0 && (
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.5, color: '#A8A3A0' }}>
          {license
            ? 'No Macs activated yet. Paste your licence key in Stackroost › Settings › License.'
            : 'Macs show up here once you subscribe and activate Stackroost.'}
        </p>
      )}
      {devices.map((d) => (
        <div key={d.id} className="r">
          <span
            style={{
              width: 44,
              height: 44,
              borderRadius: 12,
              background: 'rgba(255,255,255,0.06)',
              color: '#F4F1EC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon svg={ICONS.laptop} size={20} />
          </span>
          <div
            style={{
              flex: '1 1 160px',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              minWidth: 0,
            }}
          >
            <span style={{ fontSize: 15, fontWeight: 500, overflowWrap: 'anywhere' }}>
              {d.name}
            </span>
            <span className="mono" style={{ fontSize: 12, color: '#A8A3A0' }}>
              Stackroost {d.appVersion} · {lastSeen(d.lastSeenAt)}
            </span>
          </div>
          <button
            type="button"
            className="pill p-line"
            style={{ marginLeft: 'auto', height: 36, padding: '0 16px', fontSize: 13 }}
            onClick={() => onRemove(d)}
          >
            Deactivate
          </button>
        </div>
      ))}
    </section>
  );
}

const INVOICE_STATUS: Record<Invoice['status'], { label: string; tone: string }> = {
  paid: { label: 'Paid', tone: 'badge-success' },
  due: { label: 'Due', tone: 'badge-muted' },
  past_due: { label: 'Past due', tone: 'badge-danger' },
};

/** Recent invoices and the card on file (live from Paddle via the API); everything else is in the portal. */
function Billing({
  hasSubscription,
  portalBusy,
  onPortal,
}: {
  hasSubscription: boolean;
  portalBusy: boolean;
  onPortal: () => void;
}) {
  const [state, setState] = useState<
    { state: 'loading' } | { state: 'error' } | { state: 'ready'; data: Invoices }
  >({ state: 'loading' });
  const [opening, setOpening] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    api<Invoices>('/v1/billing/invoices').then(
      (data) => live && setState({ state: 'ready', data }),
      () => live && setState({ state: 'error' })
    );
    return () => {
      live = false;
    };
  }, []);

  const openPdf = async (id: string) => {
    // Open the tab now, inside the click, so popup blockers allow it; point it at the PDF when the link arrives.
    const tab = window.open('', '_blank');
    setOpening(id);
    setPdfError(null);
    try {
      const { url } = await api<{ url: string }>(
        `/v1/billing/invoices/${encodeURIComponent(id)}/pdf`
      );
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else location.assign(url);
    } catch (e) {
      tab?.close();
      setPdfError(errorMessage(e));
    } finally {
      setOpening(null);
    }
  };

  const card = state.state === 'ready' ? state.data.card : null;
  const invoices = state.state === 'ready' ? state.data.invoices : [];

  return (
    <section id="billing" className="card glass">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h2 className="ct" style={{ margin: 0 }}>
          Billing
        </h2>
        {card ? (
          <span
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px',
              borderRadius: 14,
              background: 'rgba(255,255,255,0.05)',
            }}
          >
            <span
              className="mono"
              style={{
                padding: '3px 8px',
                borderRadius: 6,
                background: 'rgba(255,255,255,0.10)',
                fontSize: 11,
                textTransform: 'uppercase',
              }}
            >
              {card.brand.replace(/_/g, ' ')}
            </span>
            <span style={{ fontSize: 14 }}>ending {card.last4}</span>
            <button
              type="button"
              onClick={onPortal}
              disabled={portalBusy}
              style={{
                border: 'none',
                background: 'none',
                padding: 0,
                color: '#FF8A47',
                fontFamily: 'inherit',
                fontSize: 14,
                cursor: 'pointer',
              }}
            >
              {portalBusy ? 'Opening…' : 'Update'}
            </button>
          </span>
        ) : (
          hasSubscription && (
            <span style={{ marginLeft: 'auto' }}>
              <PortalButton busy={portalBusy} onClick={onPortal} label="Manage billing" />
            </span>
          )
        )}
      </div>
      {pdfError && (
        <p role="alert" style={{ margin: 0, fontSize: 14, color: '#FF5A5F' }}>
          {pdfError}
        </p>
      )}
      {state.state === 'loading' && (
        <p className="sub" style={{ margin: 0, fontSize: 15 }}>
          Loading invoices…
        </p>
      )}
      {state.state === 'error' && (
        <p className="sub" style={{ margin: 0, fontSize: 15, lineHeight: 1.55 }}>
          Your invoices couldn’t be loaded right now.
          {hasSubscription ? ' Manage billing shows them all.' : ''}
        </p>
      )}
      {state.state === 'ready' && invoices.length === 0 && (
        <p className="sub" style={{ margin: 0, fontSize: 15 }}>
          No invoices yet.
        </p>
      )}
      {invoices.length > 0 && (
        <div
          className="scroll-x"
          style={{ borderRadius: 18, border: '1px solid rgba(255,255,255,0.08)' }}
        >
          <table className="tbl" style={{ minWidth: 560 }}>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Description</th>
                <th scope="col">Amount</th>
                <th scope="col">Status</th>
                <th scope="col">
                  <span className="sr-only">Invoice</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => {
                const st = INVOICE_STATUS[inv.status];
                return (
                  <tr key={inv.id}>
                    <td className="mono">{longDate(inv.billedAt)}</td>
                    <td>{inv.description}</td>
                    <td className="mono">{money(Number(inv.amount), inv.currency)}</td>
                    <td>
                      <span className={`badge ${st.tone}`} style={{ whiteSpace: 'nowrap' }}>
                        {st.label}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        aria-label={`Invoice PDF, ${longDate(inv.billedAt)}`}
                        onClick={() => void openPdf(inv.id)}
                        disabled={opening !== null}
                        style={{
                          border: 'none',
                          background: 'none',
                          padding: 0,
                          color: '#FF8A47',
                          fontFamily: 'inherit',
                          fontSize: 14,
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {opening === inv.id ? 'Opening…' : 'PDF ›'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {invoices.length > 0 && hasSubscription && (
        <span className="sub">Older invoices and receipts are in Manage billing.</span>
      )}
    </section>
  );
}

function KeyPreview({ preview, onReplace }: { preview: string; onReplace: () => void }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        minHeight: 52,
        padding: '0 8px 0 18px',
        borderRadius: 16,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.14)',
      }}
    >
      <span
        className="mono"
        style={{
          fontSize: 'clamp(13px, 3.6vw, 15px)',
          letterSpacing: '0.04em',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          minWidth: 0,
        }}
      >
        {preview}
      </span>
      <button type="button" style={{ ...KEY_BUTTON, marginLeft: 'auto' }} onClick={onReplace}>
        Replace
      </button>
    </div>
  );
}

function KeyReveal({ licenseKey }: { licenseKey: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(licenseKey).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => setCopied(false)
    );
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        minHeight: 52,
        padding: '6px 8px 6px 18px',
        borderRadius: 16,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid #FF7A2F',
      }}
    >
      <span
        className="mono"
        style={{
          fontSize: 15,
          letterSpacing: '0.04em',
          overflowWrap: 'anywhere',
          userSelect: 'all',
        }}
      >
        {licenseKey}
      </span>
      <button
        type="button"
        aria-label="Copy licence key"
        style={{ ...KEY_BUTTON, marginLeft: 'auto' }}
        onClick={() => void copy()}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

const KEY_BUTTON = {
  height: 36,
  padding: '0 16px',
  borderRadius: 9999,
  border: 'none',
  background: 'rgba(255,255,255,0.10)',
  color: '#F4F1EC',
  fontFamily: 'inherit',
  fontSize: 13,
  cursor: 'pointer',
  flexShrink: 0,
} as const;

function PortalButton({
  busy,
  onClick,
  label,
}: {
  busy: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className="pill p-line"
      style={{ height: 40 }}
      onClick={onClick}
      disabled={busy}
    >
      {busy ? 'Opening…' : label}
    </button>
  );
}

function Banner({
  children,
  tone,
  action,
  onDismiss,
}: {
  children: ReactNode;
  tone?: 'danger';
  action?: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      className="glass"
      style={{
        borderRadius: 22,
        padding: '14px 20px',
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        flexWrap: 'wrap',
        fontSize: 15,
        borderColor: tone === 'danger' ? 'rgba(255,90,95,0.45)' : 'rgba(255,122,47,0.4)',
      }}
    >
      <span style={{ flex: '1 1 260px' }}>{children}</span>
      {action}
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          style={{
            width: 32,
            height: 32,
            borderRadius: 9999,
            border: 'none',
            background: 'transparent',
            color: '#A8A3A0',
            cursor: 'pointer',
            fontSize: 18,
          }}
        >
          ×
        </button>
      )}
    </div>
  );
}

function Centered({ children }: { children: ReactNode }) {
  return (
    <div
      style={{
        minHeight: '50vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 14,
        color: '#A8A3A0',
        padding: 24,
        textAlign: 'center',
      }}
    >
      {children}
    </div>
  );
}

/** Signed out: off to the sign-in page, coming straight back here (and to the same section). */
function SignInRedirect() {
  const router = useRouter();
  const redirected = useRef(false);
  useEffect(() => {
    if (redirected.current) return;
    redirected.current = true;
    router.replace(signInPath(window.location.pathname + window.location.search + window.location.hash));
  }, [router]);
  return <Centered>Taking you to sign in…</Centered>;
}

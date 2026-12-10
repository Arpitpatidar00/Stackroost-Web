'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Fragment, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ClosingCta, GLOW } from '../components/Glow';
import { ICONS, Icon } from '../components/Icon';
import { ApiError, api, signInPath } from '../lib/api';
import { config } from '../lib/config';
import { longDate, money } from '../lib/format';
import {
  MODULES,
  MODULE_GROUPS,
  includesModule,
  modulesAddedBy,
  unlocksEverything,
} from '../lib/modules';
import { openCheckout } from '../lib/paddle';
import { plansFor, priceFor, yearlySavingPercent, type Interval } from '../lib/plans';
import { useSession, type Session } from '../lib/session';
import type { AccountOverview, Catalogue, ChangePreview, Plan, Price } from '../lib/types';

type Load<T> =
  { state: 'loading' } | { state: 'error'; message: string } | { state: 'ready'; data: T };

interface PendingChange {
  plan: Plan;
  price: Price;
  preview: ChangePreview;
}

const errorMessage = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';

/** A subscription that can be changed (not ended) — buying again would be refused. */
const liveSubscription = (overview: AccountOverview | null) =>
  overview?.subscription && overview.subscription.status !== 'canceled'
    ? overview.subscription
    : null;

export function PricingPage({ session: providedSession }: { session?: Session }) {
  const router = useRouter();
  const fallbackSession = useSession();
  const session = providedSession ?? fallbackSession;
  const [interval, setBilling] = useState<Interval>('month');
  const [catalogue, setCatalogue] = useState<Load<Catalogue>>({ state: 'loading' });
  const [overview, setOverview] = useState<AccountOverview | null>(null);
  const [busyPrice, setBusyPrice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [change, setChange] = useState<PendingChange | null>(null);
  const [changeError, setChangeError] = useState<string | null>(null);
  const [changing, setChanging] = useState(false);

  // Only the newest request may set state (a retry or remount can overlap an older one).
  const latest = useRef(0);
  const loadCatalogue = useCallback(() => {
    const id = ++latest.current;
    setCatalogue({ state: 'loading' });
    api<Catalogue>('/v1/plans').then(
      (data) => id === latest.current && setCatalogue({ state: 'ready', data }),
      (e: unknown) =>
        id === latest.current && setCatalogue({ state: 'error', message: errorMessage(e) })
    );
  }, []);

  useEffect(loadCatalogue, [loadCatalogue]);

  const signedIn = session.state === 'signed-in';
  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    api<AccountOverview>('/v1/account').then(
      (o) => live && setOverview(o),
      () => undefined // the page still works; buying re-checks server-side
    );
    return () => {
      live = false;
    };
  }, [signedIn]);

  const startCheckout = useCallback(async (data: Catalogue, price: Price) => {
    setError(null);
    setBusyPrice(price.priceId);
    try {
      const { transactionId } = await api<{ transactionId: string }>('/v1/billing/checkout', {
        body: { priceId: price.priceId },
      });
      await openCheckout(data.checkout, transactionId);
    } catch (e) {
      if (e instanceof ApiError && e.code === 'ALREADY_SUBSCRIBED') {
        setError(
          'You already have a subscription. Pick a plan below to switch, or manage it from your account.'
        );
        api<AccountOverview>('/v1/account').then(setOverview, () => undefined);
      } else setError(errorMessage(e));
    } finally {
      setBusyPrice(null);
    }
  }, []);

  const previewChange = async (plan: Plan, price: Price) => {
    setError(null);
    setBusyPrice(price.priceId);
    try {
      const preview = await api<ChangePreview>('/v1/billing/subscription/change/preview', {
        body: { priceId: price.priceId },
      });
      setChangeError(null);
      setChange({ plan, price, preview });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusyPrice(null);
    }
  };

  const confirmChange = async () => {
    if (!change) return;
    setChanging(true);
    setChangeError(null);
    try {
      await api('/v1/billing/subscription/change', { body: { priceId: change.price.priceId } });
      setChange(null);
      router.push('/account?changed=1');
    } catch (e) {
      setChangeError(errorMessage(e));
    } finally {
      setChanging(false);
    }
  };

  const choose = (data: Catalogue, plan: Plan, price: Price) => {
    if (session.state === 'loading') return;
    if (session.state === 'anonymous') {
      // Sign in, then come back here and continue straight to checkout.
      router.push(signInPath(`/pricing?checkout=${encodeURIComponent(price.priceId)}`));
      return;
    }
    if (liveSubscription(overview)) void previewChange(plan, price);
    else void startCheckout(data, price);
  };

  // Back from sign-in with a chosen price: continue to checkout once.
  useEffect(() => {
    if (catalogue.state !== 'ready' || session.state !== 'signed-in') return;
    const params = new URLSearchParams(location.search);
    const priceId = params.get('checkout');
    if (!priceId) return;
    history.replaceState(null, '', '/pricing');
    const plan = catalogue.data.plans.find((p) => p.prices.some((x) => x.priceId === priceId));
    const price = plan?.prices.find((x) => x.priceId === priceId);
    if (!plan || !price) return;
    setBilling(price.interval);
    void startCheckout(catalogue.data, price);
  }, [catalogue, session.state, startCheckout]);

  const data = catalogue.state === 'ready' ? catalogue.data : null;
  const plans = data ? plansFor(data.plans, interval) : [];
  const saving = data ? yearlySavingPercent(data.plans) : null;
  const hasYearly = data ? data.plans.some((p) => priceFor(p, 'year')) : true;
  const currencies = data
    ? [...new Set(data.plans.flatMap((p) => p.prices.map((x) => x.currency)))]
    : [];
  const current = liveSubscription(overview);

  return (
    <div className="app-page">
      <section
        className="wrap"
        style={{
          paddingTop: 80,
          paddingBottom: 48,
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <p style={{ margin: 0, fontSize: 20, fontWeight: 500 }}>Pricing</p>
        <h1
          style={{
            margin: 0,
            fontSize: 'clamp(44px, 7vw, 84px)',
            lineHeight: 1.02,
            fontWeight: 600,
            letterSpacing: '-0.035em',
          }}
        >
          Pick the modules
          <br />
          you need.
        </h1>
        <p className="lead" style={{ maxWidth: 620 }}>
          Your plan decides which modules are on. Subscribe, paste the key from your email into
          Stackroost, and it checks your plan offline.
        </p>
        {hasYearly && (
          <div
            role="group"
            aria-label="Billing period"
            style={{
              display: 'flex',
              gap: 4,
              padding: 4,
              borderRadius: 9999,
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid rgba(255,255,255,0.09)',
              marginTop: 8,
            }}
          >
            <IntervalButton active={interval === 'month'} onClick={() => setBilling('month')}>
              Monthly
            </IntervalButton>
            <IntervalButton active={interval === 'year'} onClick={() => setBilling('year')}>
              Yearly
              {saving !== null && (
                <span style={{ color: interval === 'year' ? '#9C3D08' : '#FF8A47' }}>
                  {' '}
                  · save {saving}%
                </span>
              )}
            </IntervalButton>
          </div>
        )}
      </section>

      <section className="wrap" style={{ paddingBottom: 32 }}>
        {error && (
          <p
            role="alert"
            className="glass"
            style={{
              margin: '0 0 20px',
              padding: '14px 20px',
              borderRadius: 18,
              fontSize: 15,
              color: '#F4F1EC',
              borderColor: 'rgba(255,122,47,0.4)',
            }}
          >
            {error} {current && <Link href="/account">Go to your account ›</Link>}
          </p>
        )}

        {catalogue.state === 'loading' && (
          <p style={{ textAlign: 'center', color: '#A8A3A0' }}>Loading plans…</p>
        )}
        {catalogue.state === 'error' && (
          <div
            role="alert"
            style={{
              textAlign: 'center',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 12,
              color: '#A8A3A0',
            }}
          >
            <span>{catalogue.message}</span>
            <button type="button" className="pill p-line" onClick={loadCatalogue}>
              Try again
            </button>
          </div>
        )}
        {data && plans.length === 0 && (
          <p style={{ textAlign: 'center', color: '#A8A3A0' }}>
            No plans are on sale right now. Please check back soon.
          </p>
        )}

        {data && plans.length > 0 && (
          <>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))',
                gap: 20,
                alignItems: 'stretch',
              }}
            >
              {plans.map((plan, i) => {
                const price = priceFor(plan, interval);
                if (!price) return null;
                const isCurrent = current?.priceId === price.priceId;
                const pending = current?.pendingPlanChange?.priceId === price.priceId;
                return (
                  <PlanCard
                    key={plan.key}
                    plan={plan}
                    price={price}
                    lower={i > 0 ? plans[i - 1] : undefined}
                    featured={i === plans.length - 1 && plans.length > 1}
                    action={
                      isCurrent
                        ? 'Current plan'
                        : pending
                          ? 'Switch scheduled'
                          : current
                            ? `Switch to ${plan.name}`
                            : `Subscribe to ${plan.name}`
                    }
                    disabled={
                      isCurrent || pending || busyPrice !== null || session.state === 'loading'
                    }
                    busy={busyPrice === price.priceId}
                    onChoose={() => choose(data, plan, price)}
                  />
                );
              })}
            </div>
            <EveryPlan />
            <p style={{ margin: '16px 0 0', textAlign: 'center', fontSize: 13, color: '#A8A3A0' }}>
              {currencies.length === 1
                ? `Prices in ${currencies[0] ?? ''}, plus applicable taxes.`
                : 'Plus applicable taxes.'}{' '}
              Cancel any time from your account.
            </p>
          </>
        )}
      </section>

      <Licensing topPlan={plans.at(-1)?.key ?? null} />

      {data && plans.length > 0 && (
        <CompareTable plans={plans} maxDevices={data.license.maxDevices} />
      )}

      <Faq />

      <ClosingCta />

      <ConfirmDialog
        open={change !== null}
        title={change ? `Switch to ${change.plan.name}?` : ''}
        confirmLabel={
          change?.preview.dueNow?.action === 'charge' ? 'Pay and switch' : 'Switch plan'
        }
        busy={changing}
        error={changeError}
        onConfirm={() => void confirmChange()}
        onClose={() => setChange(null)}
      >
        {change && <ChangeSummary change={change} />}
      </ConfirmDialog>
    </div>
  );
}

function ChangeSummary({ change }: { change: PendingChange }) {
  const { preview, plan, price } = change;
  const per = price.interval === 'year' ? 'per year' : 'per month';
  const due = preview.dueNow ? money(Number(preview.dueNow.amount), preview.dueNow.currency) : null;
  return (
    <>
      <p style={{ margin: 0 }}>
        {plan.name} is {money(price.amountMinor, price.currency)} {per}.
      </p>
      {preview.change === 'downgrade' ? (
        <p style={{ margin: '8px 0 0' }}>
          You keep your current plan until{' '}
          {preview.effectiveAt ? longDate(preview.effectiveAt) : 'the end of this billing period'},
          then switch. Nothing is charged now.
        </p>
      ) : due && preview.dueNow?.action === 'charge' ? (
        <p style={{ margin: '8px 0 0' }}>
          The switch is immediate. You pay {due} now for the rest of this billing period.
        </p>
      ) : due ? (
        <p style={{ margin: '8px 0 0' }}>
          The switch is immediate. {due} is credited to your next bill.
        </p>
      ) : (
        <p style={{ margin: '8px 0 0' }}>The switch is immediate.</p>
      )}
    </>
  );
}

function IntervalButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      style={{
        height: 40,
        padding: '0 20px',
        borderRadius: 9999,
        border: 'none',
        background: active ? '#F4F1EC' : 'transparent',
        color: active ? '#141215' : '#A8A3A0',
        fontFamily: 'inherit',
        fontSize: 14,
        fontWeight: 500,
        cursor: 'pointer',
      }}
    >
      {children}
    </button>
  );
}

interface PlanCardProps {
  plan: Plan;
  price: Price;
  lower: Plan | undefined;
  featured: boolean;
  action: string;
  disabled: boolean;
  busy: boolean;
  onChoose: () => void;
}

function PlanCard({
  plan,
  price,
  lower,
  featured,
  action,
  disabled,
  busy,
  onChoose,
}: PlanCardProps) {
  const added = modulesAddedBy(plan, lower);
  return (
    <div
      className="card"
      style={{
        padding: 32,
        gap: 20,
        ...(featured
          ? {
              background: 'rgba(255,255,255,0.06)',
              border: '1px solid #FF7A2F',
              boxShadow: '0 0 0 4px rgba(255,122,47,0.18), 0 30px 80px rgba(0,0,0,0.4)',
            }
          : { background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }),
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <h2 style={{ margin: 0, fontSize: 26, fontWeight: 600, letterSpacing: '-0.02em' }}>
          {plan.name}
        </h2>
        {unlocksEverything(plan.modules) && (
          <span
            className="badge badge-warning"
            style={{ marginLeft: 'auto', whiteSpace: 'nowrap' }}
          >
            Every module
          </span>
        )}
      </div>
      {plan.description && (
        <span style={{ fontSize: 15, color: '#A8A3A0', marginTop: -10 }}>{plan.description}</span>
      )}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 52, fontWeight: 500, letterSpacing: '-0.035em' }}>
          {money(price.amountMinor, price.currency)}
        </span>
        <span style={{ fontSize: 15, color: '#A8A3A0' }}>
          {price.interval === 'year' ? 'per year' : 'per month'}
        </span>
      </div>
      <button
        type="button"
        className={`pill ${featured ? 'p-ink' : 'p-line'}`}
        disabled={disabled}
        onClick={onChoose}
        aria-busy={busy}
      >
        {busy ? 'One moment…' : action}
      </button>
      {added.length > 0 && (
        <>
          <div style={{ height: 1, background: 'rgba(255,255,255,0.08)' }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: '#A8A3A0' }}>
            {lower ? `Everything in ${lower.name}, plus` : 'Includes'}
          </span>
          <ul
            aria-label={`${plan.name} modules`}
            style={{
              margin: 0,
              padding: 0,
              listStyle: 'none',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            {added.map((m) => (
              <li key={m.anchor}>
                <Link href={`/features#${m.anchor}`} className="mchip">
                  <i>
                    <Icon svg={m.icon} size={13} />
                  </i>
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

const EVERY_PLAN: [string, string][] = [
  [ICONS.lock, 'Passwords in Keychain'],
  [ICONS.eye, 'Read-only by default'],
  [ICONS.key, 'Licence checked offline'],
  [ICONS.download, 'Updates included'],
  [ICONS.list, 'Every change journaled'],
];

function EveryPlan() {
  return (
    <div
      className="glass"
      style={{
        marginTop: 20,
        borderRadius: 22,
        padding: '18px 24px',
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: '14px 28px',
      }}
    >
      <span style={{ fontSize: 14, fontWeight: 600 }}>Every plan</span>
      {EVERY_PLAN.map(([icon, label]) => (
        <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14 }}>
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: 'rgba(255,122,47,0.14)',
              color: '#FF8A47',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon svg={icon} size={16} />
          </span>
          {label}
        </div>
      ))}
    </div>
  );
}

/** "How licensing works" with the app's Settings › License pane, as designed (an illustration). */
function Licensing({ topPlan }: { topPlan: string | null }) {
  return (
    <section className="wrap" style={{ paddingTop: 72, paddingBottom: 96 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '24px 64px',
          alignItems: 'flex-end',
          marginBottom: 32,
        }}
      >
        <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p className="eb">How licensing works</p>
          <h2 className="h2">One key. Checked offline.</h2>
        </div>
        <ol
          style={{
            flex: '1 1 420px',
            margin: 0,
            padding: 0,
            listStyle: 'none',
            display: 'flex',
            flexDirection: 'column',
            gap: 14,
            fontSize: 16,
          }}
        >
          {[
            'Subscribe and we email you a licence key.',
            'Paste it in Settings › License. This Mac takes one seat.',
            'Your plan turns its modules on, and renews in the background.',
          ].map((step, i) => (
            <li key={step} style={{ display: 'flex', gap: 14, alignItems: 'baseline' }}>
              <span className="mono" style={{ color: '#FF8A47' }}>
                0{i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>
      <div
        aria-hidden="true"
        style={{
          ...GLOW,
          borderRadius: 32,
          overflow: 'hidden',
          padding: 'clamp(20px, 4vw, 56px)',
          boxShadow: '0 40px 100px rgba(0,0,0,0.45)',
        }}
      >
        <div style={{ maxWidth: 820, margin: '0 auto' }}>
          <div
            style={{
              borderRadius: 14,
              overflow: 'hidden',
              backgroundColor: 'rgba(22,19,23,0.92)',
              backgroundImage:
                'radial-gradient(500px 300px at 90% 0%, rgba(255,122,47,0.12), transparent 70%)',
              border: '0.5px solid rgba(255,255,255,0.22)',
              boxShadow:
                '0 0 0 0.5px rgba(0,0,0,0.6), 0 30px 70px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.08)',
            }}
          >
            <div
              style={{
                height: 38,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '0 14px',
                position: 'relative',
                borderBottom: '1px solid rgba(255,255,255,0.06)',
              }}
            >
              {['#FF5F57', '#FEBC2E', '#28C840'].map((c) => (
                <span
                  key={c}
                  style={{ width: 12, height: 12, borderRadius: 9999, background: c }}
                />
              ))}
              <span
                className="hide-sm"
                style={{
                  position: 'absolute',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  fontSize: 13,
                  fontWeight: 600,
                  color: 'rgba(244,241,236,0.7)',
                  whiteSpace: 'nowrap',
                }}
              >
                Stackroost — Settings
              </span>
            </div>
            <div style={{ display: 'flex' }}>
              <div
                className="hide-sm"
                style={{
                  flex: '0 0 170px',
                  padding: '12px 8px',
                  borderRight: '1px solid rgba(255,255,255,0.06)',
                  background: 'rgba(10,9,11,0.35)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  fontSize: 13,
                  color: '#A8A3A0',
                }}
              >
                {['Features', 'Appearance', 'License', 'Servers', 'Mac Clean'].map((s) => (
                  <span
                    key={s}
                    style={
                      s === 'License'
                        ? {
                            padding: '7px 10px',
                            borderRadius: 10,
                            background: 'rgba(255,255,255,0.10)',
                            color: '#F4F1EC',
                          }
                        : { padding: '7px 10px' }
                    }
                  >
                    {s}
                  </span>
                ))}
              </div>
              <div
                style={{
                  flex: '1 1 0',
                  minWidth: 0,
                  padding: '18px 20px 22px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 18, fontWeight: 600 }}>License</span>
                  {topPlan && (
                    <span className="badge badge-muted" style={{ marginLeft: 'auto' }}>
                      {topPlan}
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 13, lineHeight: 1.5, color: '#A8A3A0' }}>
                  Your plan decides which features are on. Stackroost checks it offline and renews
                  it in the background.
                </span>
                <div
                  className="mono"
                  style={{
                    height: 40,
                    display: 'flex',
                    alignItems: 'center',
                    padding: '0 12px',
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.16)',
                    background: 'rgba(255,255,255,0.04)',
                    fontSize: 13,
                  }}
                >
                  SRST-••••-••••-••••
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span className="badge badge-success">Active</span>
                  <span style={{ fontSize: 13, color: '#A8A3A0' }}>Renews in the background.</span>
                  <span style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: 9999,
                        border: '1px solid rgba(255,255,255,0.16)',
                        fontSize: 12,
                      }}
                    >
                      Refresh
                    </span>
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: 9999,
                        border: '1px solid rgba(255,90,95,0.6)',
                        color: '#FF5A5F',
                        fontSize: 12,
                      }}
                    >
                      Deactivate this Mac
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CompareTable({ plans, maxDevices }: { plans: Plan[]; maxDevices: number }) {
  return (
    <section className="wrap" style={{ paddingBottom: 96 }}>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'flex-end',
          gap: 20,
          marginBottom: 28,
        }}
      >
        <div style={{ flex: '1 1 420px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <p className="eb">Compare plans</p>
          <h2 className="h2">What's in each plan.</h2>
        </div>
        <Link href="/features" style={{ fontSize: 17 }}>
          See every feature ›
        </Link>
      </div>
      <div
        className="glass"
        style={{ borderRadius: 28, overflowX: 'auto', padding: '4px 8px 8px' }}
      >
        <table className="tbl" style={{ minWidth: 560 }}>
          <thead>
            <tr>
              <th scope="col" style={{ width: '60%' }}>
                Module
              </th>
              {plans.map((p, i) => (
                <th
                  key={p.key}
                  scope="col"
                  style={
                    i === plans.length - 1 && plans.length > 1 ? { color: '#FF8A47' } : undefined
                  }
                >
                  {p.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MODULE_GROUPS.map((group) => (
              <Fragment key={group}>
                <tr>
                  <th
                    colSpan={plans.length + 1}
                    scope="colgroup"
                    style={{
                      padding: '22px 18px 8px',
                      fontSize: 13,
                      fontWeight: 500,
                      color: '#FF8A47',
                      borderBottom: 'none',
                    }}
                  >
                    {group}
                  </th>
                </tr>
                {MODULES.filter((m) => m.group === group).map((m) => (
                  <tr key={m.anchor}>
                    <th scope="row" style={{ fontWeight: 400 }}>
                      <Link href={`/features#${m.anchor}`} style={{ color: '#F4F1EC' }}>
                        {m.label}
                      </Link>
                    </th>
                    {plans.map((p) =>
                      includesModule(p.modules, m) ? (
                        <td key={p.key} className="yes">
                          <svg
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            role="img"
                            aria-label="Included"
                          >
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        </td>
                      ) : (
                        <td key={p.key} className="no">
                          <span aria-hidden="true">—</span>
                          <span className="sr-only">Not included</span>
                        </td>
                      )
                    )}
                  </tr>
                ))}
              </Fragment>
            ))}
            <tr>
              <th
                colSpan={plans.length + 1}
                scope="colgroup"
                style={{
                  padding: '22px 18px 8px',
                  fontSize: 13,
                  fontWeight: 500,
                  color: '#FF8A47',
                  borderBottom: 'none',
                }}
              >
                Licence
              </th>
            </tr>
            <tr>
              <th scope="row" style={{ fontWeight: 400 }}>
                Macs per licence
              </th>
              {plans.map((p) => (
                <td key={p.key} className="mono">
                  {maxDevices}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
}

const FAQ: [string, string][] = [
  [
    'How do I activate Stackroost?',
    'Subscribe here and we email you a licence key. Paste it in Stackroost › Settings › License. The app checks your plan offline and renews it in the background.',
  ],
  [
    'Can I move my licence to another Mac?',
    'Yes. Deactivate the old Mac from the app or from your account to free its seat, then activate the new one.',
  ],
  [
    'What happens if my subscription ends?',
    'Modules your plan no longer covers turn off. Your settings and data stay on your Mac for when you come back.',
  ],
  [
    'Does Stackroost send my data anywhere?',
    'No. Passwords stay in your Keychain and Stackroost talks to your servers and databases directly from your Mac. On its own it only checks your licence and looks for updates.',
  ],
  [
    'Can it change things on my servers by accident?',
    "No action runs without a click, and prod actions ask you to type the host's name first.",
  ],
  ['Which Macs are supported?', `macOS 11 or later, on ${config.supportedMacs}.`],
];

function Faq() {
  return (
    <section id="faq" className="wrap" style={{ paddingBottom: 96 }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
        <p className="eb">Questions</p>
        <h2 className="h2">Before you subscribe.</h2>
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))',
          gap: 14,
          alignItems: 'start',
        }}
      >
        {FAQ.map(([q, a], i) => (
          <details key={q} className="q glass" open={i === 0}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

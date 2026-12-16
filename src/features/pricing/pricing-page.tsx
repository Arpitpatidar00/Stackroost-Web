'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { ClosingCta } from '@/components/shared/closing-cta';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { Container, Lead } from '@/components/shared/page';
import { Button } from '@/components/ui/button';
import { ApiError, api, signInPath } from '@/lib/api';
import { longDate, money } from '@/lib/format';
import { openCheckout } from '@/lib/paddle';
import { plansFor, priceFor, yearlySavingPercent, type Interval } from '@/lib/plans';
import { useSession, type Session } from '@/lib/session';
import type { AccountOverview, Catalogue, ChangePreview, Plan, Price } from '@/lib/types';
import { CompareTable } from './compare-table';
import { EveryPlan } from './every-plan';
import { Faq } from './faq';
import { FreeLaunchCard } from './free-launch-card';
import { Licensing } from './licensing';
import { PlanCard } from './plan-card';
import { Routes } from '@/lib/routes';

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

/** `/pricing`: live plans and prices, checkout and plan switching; or the free launch plan. */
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
      router.push(`${Routes.Account}?changed=1`);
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
      router.push(signInPath(`${Routes.Pricing}?checkout=${encodeURIComponent(price.priceId)}`));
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
    history.replaceState(null, '', Routes.Pricing);
    const plan = catalogue.data.plans.find((p) => p.prices.some((x) => x.priceId === priceId));
    const price = plan?.prices.find((x) => x.priceId === priceId);
    if (!plan || !price) return;
    setBilling(price.interval);
    void startCheckout(catalogue.data, price);
  }, [catalogue, session.state, startCheckout]);

  const data = catalogue.state === 'ready' ? catalogue.data : null;
  const freePlan = data?.plans.find((p) => p.key === data.freeAccess?.plan) ?? null;
  const plans = data && !freePlan ? plansFor(data.plans, interval) : [];
  const saving = data ? yearlySavingPercent(data.plans) : null;
  const hasYearly = data ? !freePlan && data.plans.some((p) => priceFor(p, 'year')) : true;
  const currencies = data
    ? [...new Set(data.plans.flatMap((p) => p.prices.map((x) => x.currency)))]
    : [];
  const current = liveSubscription(overview);

  return (
    <div>
      <Container asChild>
        <section className="flex flex-col items-center gap-[18px] pt-20 pb-12 text-center">
          <p className="m-0 text-[20px] font-medium">Pricing</p>
          <h1 className="m-0 text-[length:clamp(44px,7vw,84px)] leading-[1.02] font-semibold tracking-[-0.035em]">
            Pick the modules
            <br />
            you need.
          </h1>
          <Lead className="max-w-[620px]">
            {freePlan
              ? `Stackroost ${freePlan.name} is free during launch. Sign in, paste the key from your email into Stackroost, and every module it includes is on.`
              : 'Your plan decides which modules are on. Subscribe, paste the key from your email into Stackroost, and it checks your plan offline.'}
          </Lead>
          {hasYearly && (
            <div
              role="group"
              aria-label="Billing period"
              className="mt-2 flex gap-1 rounded-full border border-border bg-white/6 p-1"
            >
              <IntervalButton active={interval === 'month'} onClick={() => setBilling('month')}>
                Monthly
              </IntervalButton>
              <IntervalButton active={interval === 'year'} onClick={() => setBilling('year')}>
                Yearly
                {saving !== null && (
                  <span className={interval === 'year' ? 'text-[#9c3d08]' : 'text-ember-light'}>
                    {' '}
                    · save {saving}%
                  </span>
                )}
              </IntervalButton>
            </div>
          )}
        </section>
      </Container>

      <Container asChild>
        <section className="pb-8">
          {error && (
            <p
              role="alert"
              className="m-0 mb-5 rounded-[18px] border border-ember/40 bg-card px-5 py-3.5 text-[15px] text-foreground shadow-panel"
            >
              {error} {current && <Link href={Routes.Account}>Go to your account ›</Link>}
            </p>
          )}

          {catalogue.state === 'loading' && (
            <p className="my-4 text-center text-muted-foreground">Loading plans…</p>
          )}
          {catalogue.state === 'error' && (
            <div
              role="alert"
              className="flex flex-col items-center gap-3 text-center text-muted-foreground"
            >
              <span>{catalogue.message}</span>
              <Button type="button" variant="line" size="pill" onClick={loadCatalogue}>
                Try again
              </Button>
            </div>
          )}
          {freePlan && (
            <>
              <FreeLaunchCard plan={freePlan} signedIn={signedIn} />
              <EveryPlan />
            </>
          )}
          {data && !freePlan && plans.length === 0 && (
            <p className="my-4 text-center text-muted-foreground">
              No plans are on sale right now. Please check back soon.
            </p>
          )}

          {data && plans.length > 0 && (
            <>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(360px,100%),1fr))] items-stretch gap-5">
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
              <p className="mt-4 mb-0 text-center text-[13px] text-muted-foreground">
                {currencies.length === 1
                  ? `Prices in ${currencies[0] ?? ''}, plus applicable taxes.`
                  : 'Plus applicable taxes.'}{' '}
                Cancel any time from your account.
              </p>
            </>
          )}
        </section>
      </Container>

      <Licensing topPlan={(freePlan ?? plans.at(-1))?.key ?? null} free={freePlan !== null} />

      {data && plans.length > 0 && (
        <CompareTable plans={plans} maxDevices={data.license.maxDevices} />
      )}

      <Faq free={freePlan !== null} />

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
      <p className="m-0">
        {plan.name} is {money(price.amountMinor, price.currency)} {per}.
      </p>
      {preview.change === 'downgrade' ? (
        <p className="mt-2 mb-0">
          You keep your current plan until{' '}
          {preview.effectiveAt ? longDate(preview.effectiveAt) : 'the end of this billing period'},
          then switch. Nothing is charged now.
        </p>
      ) : due && preview.dueNow?.action === 'charge' ? (
        <p className="mt-2 mb-0">
          The switch is immediate. You pay {due} now for the rest of this billing period.
        </p>
      ) : due ? (
        <p className="mt-2 mb-0">The switch is immediate. {due} is credited to your next bill.</p>
      ) : (
        <p className="mt-2 mb-0">The switch is immediate.</p>
      )}
    </>
  );
}

/** One half of the Monthly / Yearly switch. */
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
    <Button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      variant={active ? 'default' : 'ghost'}
      className="border-0 px-5"
    >
      <span>{children}</span>
    </Button>
  );
}

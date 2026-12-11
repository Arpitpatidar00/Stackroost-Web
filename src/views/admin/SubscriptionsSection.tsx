'use client';

import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { api, apiPage } from '../../lib/api';
import type {
  AdminPlan,
  AdminSubscription,
  EffectiveFrom,
  SubscriptionStatus,
} from '../../lib/adminTypes';
import { longDate } from '../../lib/format';
import { Badge, ErrorNote, Pager, Panel, query, useAction, useLoad } from './ui';

type Action = { kind: 'cancel' | 'pause' | 'resume'; sub: AdminSubscription } | null;

const ACTION_COPY = {
  cancel: { title: 'Cancel subscription', confirm: 'Cancel subscription' },
  pause: { title: 'Pause subscription', confirm: 'Pause subscription' },
  resume: { title: 'Resume subscription', confirm: 'Resume' },
};

/**
 * Subscriptions mirrored from Paddle. Actions go to Paddle; the row updates when
 * its webhook arrives (seconds), so a reload right after may still show the old state.
 */
export function SubscriptionsSection({ onOpenAccount }: { onOpenAccount: (id: string) => void }) {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<SubscriptionStatus | ''>('');
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState('');
  const subs = useLoad(
    () =>
      apiPage<AdminSubscription>(
        `/v1/admin/subscriptions${query({ page, limit: 20, status, search: submitted })}`
      ),
    [page, status, submitted]
  );
  const plans = useLoad(() => api<AdminPlan[]>('/v1/admin/plans'), []);
  const [action, setAction] = useState<Action>(null);
  const [effectiveFrom, setEffectiveFrom] = useState<EffectiveFrom>('next_billing_period');
  const [notice, setNotice] = useState<string | null>(null);
  const act = useAction();

  const planOf = (priceId: string | null) => {
    if (!priceId) return null;
    for (const p of plans.data ?? []) {
      const price = p.prices.find((x) => x.paddlePriceId === priceId);
      if (price) return `${p.name} · ${price.interval}ly`;
    }
    return priceId;
  };

  const confirm = () => {
    if (!action) return;
    const { kind, sub } = action;
    void act
      .run(async () => {
        await api(`/v1/admin/subscriptions/${sub.id}/${kind}`, {
          body: kind === 'resume' ? {} : { effectiveFrom },
        });
      })
      .then((ok) => {
        if (!ok) return;
        setAction(null);
        setNotice(
          `Sent to Paddle: ${kind} ${sub.id}. The list updates when Paddle confirms (usually seconds).`
        );
        window.setTimeout(subs.reload, 2_000);
      });
  };

  return (
    <Panel
      title="Subscriptions"
      sub="Paddle is the source of truth; this is the webhook mirror."
      actions={
        <form
          role="search"
          style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSubmitted(search.trim());
          }}
        >
          <input
            className="field"
            style={{ height: 40, width: 220 }}
            placeholder="Email or sub_…"
            aria-label="Search subscriptions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="field"
            aria-label="Status"
            style={{ height: 40, width: 'auto' }}
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as SubscriptionStatus | '');
              setPage(1);
            }}
          >
            <option value="">Any status</option>
            <option value="active">Active</option>
            <option value="trialing">Trialing</option>
            <option value="past_due">Past due</option>
            <option value="paused">Paused</option>
            <option value="canceled">Canceled</option>
          </select>
          <button type="submit" className="btn btn-outline">
            Search
          </button>
        </form>
      }
    >
      {notice && (
        <p role="status" className="sub" style={{ margin: 0, color: '#5BE08F' }}>
          {notice}
        </p>
      )}
      <ErrorNote problem={subs.error} onRetry={subs.reload} />
      <div className="scroll-x">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Customer</th>
              <th scope="col">Plan</th>
              <th scope="col">Status</th>
              <th scope="col">Period ends</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {subs.loading && !subs.data && (
              <tr>
                <td colSpan={5} className="sub">
                  Loading…
                </td>
              </tr>
            )}
            {subs.data?.items.length === 0 && (
              <tr>
                <td colSpan={5} className="sub">
                  No subscriptions match.
                </td>
              </tr>
            )}
            {subs.data?.items.map((s) => (
              <tr key={s.id}>
                <td>
                  {s.account ? (
                    <button type="button" className="linkish" onClick={() => onOpenAccount(s.account!.id)}>
                      {s.account.email}
                    </button>
                  ) : (
                    <span className="sub">No account linked</span>
                  )}
                  <div className="mono sub">{s.id}</div>
                </td>
                <td>
                  {planOf(s.priceId)}
                  {s.pendingPriceId && (
                    <div className="sub">→ {planOf(s.pendingPriceId)} at renewal</div>
                  )}
                </td>
                <td>
                  <Badge value={s.status} />
                  {s.scheduledChange && (
                    <div className="sub">
                      {s.scheduledChange.action}s{' '}
                      {s.scheduledChange.effectiveAt ? longDate(s.scheduledChange.effectiveAt) : ''}
                    </div>
                  )}
                </td>
                <td>{s.currentPeriodEndsAt ? longDate(s.currentPeriodEndsAt) : '—'}</td>
                <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                  {s.status === 'paused' ? (
                    <button
                      type="button"
                      className="btn btn-outline"
                      onClick={() => setAction({ kind: 'resume', sub: s })}
                    >
                      Resume
                    </button>
                  ) : s.status !== 'canceled' ? (
                    <span style={{ display: 'inline-flex', gap: 6 }}>
                      <button
                        type="button"
                        className="btn btn-outline"
                        onClick={() => setAction({ kind: 'pause', sub: s })}
                      >
                        Pause
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        onClick={() => setAction({ kind: 'cancel', sub: s })}
                      >
                        Cancel
                      </button>
                    </span>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager meta={subs.data?.meta} onPage={setPage} />

      <ConfirmDialog
        open={action !== null}
        title={action ? ACTION_COPY[action.kind].title : ''}
        confirmLabel={action ? ACTION_COPY[action.kind].confirm : ''}
        danger={action?.kind === 'cancel'}
        busy={act.busy}
        error={act.error?.message ?? null}
        onClose={() => {
          setAction(null);
          act.clear();
        }}
        onConfirm={confirm}
      >
        {action && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <span>
              {action.sub.account?.email ?? action.sub.id} · {planOf(action.sub.priceId)}
            </span>
            {action.kind === 'resume' ? (
              <span>Billing restarts and the plan unlocks again in the app.</span>
            ) : (
              <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <legend className="sr-only">When</legend>
                <label style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="radio"
                    name="effectiveFrom"
                    checked={effectiveFrom === 'next_billing_period'}
                    onChange={() => setEffectiveFrom('next_billing_period')}
                  />
                  At the end of the paid period
                  {action.sub.currentPeriodEndsAt ? ` (${longDate(action.sub.currentPeriodEndsAt)})` : ''}
                </label>
                <label style={{ display: 'flex', gap: 8 }}>
                  <input
                    type="radio"
                    name="effectiveFrom"
                    checked={effectiveFrom === 'immediately'}
                    onChange={() => setEffectiveFrom('immediately')}
                  />
                  Immediately: the app locks at its next licence refresh
                </label>
              </fieldset>
            )}
          </div>
        )}
      </ConfirmDialog>
    </Panel>
  );
}

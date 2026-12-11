'use client';

import { api } from '../../lib/api';
import type { AdminStats, SubscriptionStatus } from '../../lib/adminTypes';
import { money } from '../../lib/format';
import { ErrorNote, Panel, useLoad } from './ui';

const STATUSES: SubscriptionStatus[] = ['active', 'trialing', 'past_due', 'paused', 'canceled'];

export function OverviewSection() {
  const { data, error, loading, reload } = useLoad(() => api<AdminStats>('/v1/admin/stats'), []);
  const plans = Object.entries(data?.subscriptionsByPlan ?? {});
  const mrr = Object.entries(data?.mrrMinor ?? {});
  const paying = plans.reduce(
    (n, [, c]) => n + (c.active ?? 0) + (c.trialing ?? 0) + (c.past_due ?? 0),
    0
  );

  return (
    <Panel title="Overview" sub="From the subscription mirror; MRR is at list price, before coupons.">
      <ErrorNote problem={error} onRetry={reload} />
      {loading && !data && <p className="sub">Loading…</p>}
      {data && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
            }}
          >
            <Stat label="Accounts" value={String(data.accounts)} />
            <Stat label="Paying subscriptions" value={String(paying)} />
            {mrr.length === 0 && <Stat label="MRR" value="—" />}
            {mrr.map(([currency, minor]) => (
              <Stat key={currency} label={`MRR (${currency})`} value={money(minor, currency)} />
            ))}
          </div>
          <div className="scroll-x">
            <table className="tbl">
              <thead>
                <tr>
                  <th scope="col">Plan</th>
                  {STATUSES.map((s) => (
                    <th key={s} scope="col">
                      {s.replace('_', ' ')}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {plans.length === 0 && (
                  <tr>
                    <td colSpan={STATUSES.length + 1} className="sub">
                      No subscriptions yet.
                    </td>
                  </tr>
                )}
                {plans.map(([plan, counts]) => (
                  <tr key={plan}>
                    <th scope="row">{plan}</th>
                    {STATUSES.map((s) => (
                      <td key={s}>{counts[s] ?? 0}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="r" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 4 }}>
      <span className="sub">{label}</span>
      <strong style={{ fontSize: 26, fontWeight: 600 }}>{value}</strong>
    </div>
  );
}

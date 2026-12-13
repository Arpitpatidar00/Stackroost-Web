'use client';

import { api } from '@/lib/api';
import type { AdminStats, SubscriptionStatus } from '@/lib/adminTypes';
import { money } from '@/lib/format';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Row } from '@/components/shared/page';
import { ErrorNote, Panel, SubText, useLoad } from './ui';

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
    <Panel
      title="Overview"
      sub="From the subscription mirror; MRR is at list price, before coupons."
    >
      <ErrorNote problem={error} onRetry={reload} />
      {loading && !data && <SubText>Loading…</SubText>}
      {data && (
        <>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(160px,1fr))] gap-3">
            <Stat label="Accounts" value={String(data.accounts)} />
            <Stat label="Paying subscriptions" value={String(paying)} />
            {mrr.length === 0 && <Stat label="MRR" value="—" />}
            {mrr.map(([currency, minor]) => (
              <Stat key={currency} label={`MRR (${currency})`} value={money(minor, currency)} />
            ))}
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Plan</TableHead>
                {STATUSES.map((s) => (
                  <TableHead key={s} scope="col">
                    {s.replace('_', ' ')}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {plans.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={STATUSES.length + 1}
                    className="text-[13px] text-muted-foreground"
                  >
                    No subscriptions yet.
                  </TableCell>
                </TableRow>
              )}
              {plans.map(([plan, counts]) => (
                <TableRow key={plan}>
                  <TableHead scope="row">{plan}</TableHead>
                  {STATUSES.map((s) => (
                    <TableCell key={s}>{counts[s] ?? 0}</TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </>
      )}
    </Panel>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Row className="flex-col items-start gap-1">
      <span className="text-[13px] text-muted-foreground">{label}</span>
      <strong className="text-[26px] font-semibold">{value}</strong>
    </Row>
  );
}

'use client';

import { useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { api, apiPage } from '@/lib/api';
import type {
  AdminPlan,
  AdminSubscription,
  EffectiveFrom,
  SubscriptionStatus,
} from '@/lib/adminTypes';
import { longDate } from '@/lib/format';
import { Input } from '@/components/ui/input';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AdminButton,
  disabledButtons,
  ErrorNote,
  filterControl,
  LinkButton,
  Notice,
  Pager,
  Panel,
  query,
  StatusBadge,
  useAction,
  useLoad,
} from './ui';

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
          className="flex flex-wrap gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            setSubmitted(search.trim());
          }}
        >
          <Input
            className="h-10 w-[220px]"
            placeholder="Email or sub_…"
            aria-label="Search subscriptions"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <NativeSelect
            aria-label="Status"
            className={filterControl}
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
          </NativeSelect>
          <AdminButton type="submit" variant="outline">
            Search
          </AdminButton>
        </form>
      }
    >
      {notice && <Notice>{notice}</Notice>}
      <ErrorNote problem={subs.error} onRetry={subs.reload} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Customer</TableHead>
            <TableHead scope="col">Plan</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">Period ends</TableHead>
            <TableHead scope="col">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {subs.loading && !subs.data && (
            <TableRow>
              <TableCell colSpan={5} className="text-[13px] text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          )}
          {subs.data?.items.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-[13px] text-muted-foreground">
                No subscriptions match.
              </TableCell>
            </TableRow>
          )}
          {subs.data?.items.map((s) => (
            <TableRow key={s.id}>
              <TableCell>
                {s.account ? (
                  <LinkButton inTable onClick={() => onOpenAccount(s.account!.id)}>
                    {s.account.email}
                  </LinkButton>
                ) : (
                  <span className="text-[13px] text-muted-foreground">No account linked</span>
                )}
                <div className="font-mono text-[13px] text-muted-foreground">{s.id}</div>
              </TableCell>
              <TableCell>
                {planOf(s.priceId)}
                {s.pendingPriceId && (
                  <div className="text-[13px] text-muted-foreground">
                    → {planOf(s.pendingPriceId)} at renewal
                  </div>
                )}
              </TableCell>
              <TableCell>
                <StatusBadge value={s.status} />
                {s.scheduledChange && (
                  <div className="text-[13px] text-muted-foreground">
                    {s.scheduledChange.action}s{' '}
                    {s.scheduledChange.effectiveAt ? longDate(s.scheduledChange.effectiveAt) : ''}
                  </div>
                )}
              </TableCell>
              <TableCell>{s.currentPeriodEndsAt ? longDate(s.currentPeriodEndsAt) : '—'}</TableCell>
              <TableCell className="text-right whitespace-nowrap">
                {s.status === 'paused' ? (
                  <AdminButton
                    type="button"
                    variant="outline"
                    onClick={() => setAction({ kind: 'resume', sub: s })}
                  >
                    Resume
                  </AdminButton>
                ) : s.status !== 'canceled' ? (
                  <span className="inline-flex gap-1.5">
                    <AdminButton
                      type="button"
                      variant="outline"
                      onClick={() => setAction({ kind: 'pause', sub: s })}
                    >
                      Pause
                    </AdminButton>
                    <AdminButton
                      type="button"
                      variant="destructive"
                      onClick={() => setAction({ kind: 'cancel', sub: s })}
                    >
                      Cancel
                    </AdminButton>
                  </span>
                ) : null}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pager meta={subs.data?.meta} onPage={setPage} />

      <ConfirmDialog
        open={action !== null}
        title={action ? ACTION_COPY[action.kind].title : ''}
        confirmLabel={action ? ACTION_COPY[action.kind].confirm : ''}
        danger={action?.kind === 'cancel'}
        className={disabledButtons}
        busy={act.busy}
        error={act.error?.message ?? null}
        onClose={() => {
          setAction(null);
          act.clear();
        }}
        onConfirm={confirm}
      >
        {action && (
          <div className="flex flex-col gap-3">
            <span>
              {action.sub.account?.email ?? action.sub.id} · {planOf(action.sub.priceId)}
            </span>
            {action.kind === 'resume' ? (
              <span>Billing restarts and the plan unlocks again in the app.</span>
            ) : (
              <fieldset className="flex flex-col gap-2">
                <legend className="sr-only">When</legend>
                <label className="flex gap-2">
                  <input
                    type="radio"
                    className="accent-ember"
                    name="effectiveFrom"
                    checked={effectiveFrom === 'next_billing_period'}
                    onChange={() => setEffectiveFrom('next_billing_period')}
                  />
                  At the end of the paid period
                  {action.sub.currentPeriodEndsAt
                    ? ` (${longDate(action.sub.currentPeriodEndsAt)})`
                    : ''}
                </label>
                <label className="flex gap-2">
                  <input
                    type="radio"
                    className="accent-ember"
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

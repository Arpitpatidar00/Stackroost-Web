'use client';

import { useState } from 'react';
import { api, apiPage } from '@/lib/api';
import type { AdminCoupon, AdminPlan } from '@/lib/adminTypes';
import { longDate, money } from '@/lib/format';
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
import { Row } from '@/components/shared/page';
import {
  AdminButton,
  Check,
  ErrorNote,
  Field,
  filterControl,
  grid,
  Pager,
  Panel,
  query,
  StatusBadge,
  toMinor,
  useAction,
  useLoad,
} from './ui';

type ActiveFilter = '' | 'true' | 'false';

/** Promo codes: created as Paddle discounts (Paddle enforces limits and expiry at checkout). */
export function CouponsSection() {
  const [page, setPage] = useState(1);
  const [active, setActive] = useState<ActiveFilter>('');
  const [creating, setCreating] = useState(false);
  const coupons = useLoad(
    () => apiPage<AdminCoupon>(`/v1/admin/coupons${query({ page, limit: 20, active })}`),
    [page, active]
  );
  const plans = useLoad(() => api<AdminPlan[]>('/v1/admin/plans'), []);
  const toggle = useAction();
  const planName = (id: string) => plans.data?.find((p) => p.id === id)?.name ?? id;

  const setCouponActive = (c: AdminCoupon) =>
    toggle.run(async () => {
      await api(`/v1/admin/coupons/${c.id}`, { method: 'PATCH', body: { isActive: !c.isActive } });
      coupons.reload();
    });

  return (
    <Panel
      title="Coupons"
      sub="Codes customers type at checkout. Deactivating stops new uses; past discounts stay."
      actions={
        <>
          <NativeSelect
            aria-label="Filter coupons"
            className={filterControl}
            value={active}
            onChange={(e) => {
              setActive(e.target.value as ActiveFilter);
              setPage(1);
            }}
          >
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </NativeSelect>
          {!creating && (
            <AdminButton type="button" onClick={() => setCreating(true)}>
              New coupon
            </AdminButton>
          )}
        </>
      }
    >
      {creating && plans.data && (
        <CouponForm
          plans={plans.data}
          onCancel={() => setCreating(false)}
          onSaved={() => {
            setCreating(false);
            setPage(1);
            coupons.reload();
          }}
        />
      )}
      <ErrorNote problem={coupons.error ?? toggle.error} onRetry={coupons.reload} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Code</TableHead>
            <TableHead scope="col">Discount</TableHead>
            <TableHead scope="col">Applies to</TableHead>
            <TableHead scope="col">Limits</TableHead>
            <TableHead scope="col">Status</TableHead>
            <TableHead scope="col">
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {coupons.loading && !coupons.data && (
            <TableRow>
              <TableCell colSpan={6} className="text-[13px] text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          )}
          {coupons.data?.items.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-[13px] text-muted-foreground">
                No coupons.
              </TableCell>
            </TableRow>
          )}
          {coupons.data?.items.map((c) => (
            <TableRow key={c.id}>
              <TableCell className="font-mono">{c.code}</TableCell>
              <TableCell>
                {c.type === 'percentage'
                  ? `${c.amount}% off`
                  : `${money(Number(c.amount), c.currency ?? 'USD')} off`}
                <div className="text-[13px] text-muted-foreground">
                  {c.recurring
                    ? c.maxRecurringIntervals
                      ? `first ${c.maxRecurringIntervals} payments`
                      : 'every payment'
                    : 'first payment'}
                </div>
              </TableCell>
              <TableCell>
                {c.planIds.length ? c.planIds.map(planName).join(', ') : 'All plans'}
              </TableCell>
              <TableCell className="text-[13px] text-muted-foreground">
                {c.usageLimit ? `${c.usageLimit} uses` : 'Unlimited'}
                {c.expiresAt ? ` · until ${longDate(c.expiresAt)}` : ''}
              </TableCell>
              <TableCell>
                <StatusBadge
                  value={c.isActive ? 'on' : 'off'}
                  label={c.isActive ? 'Active' : 'Inactive'}
                />
              </TableCell>
              <TableCell className="text-right">
                <AdminButton
                  type="button"
                  variant="outline"
                  disabled={toggle.busy}
                  onClick={() => void setCouponActive(c)}
                >
                  {c.isActive ? 'Deactivate' : 'Activate'}
                </AdminButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pager meta={coupons.data?.meta} onPage={setPage} />
    </Panel>
  );
}

function CouponForm({
  plans,
  onCancel,
  onSaved,
}: {
  plans: AdminPlan[];
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'percentage' | 'flat'>('percentage');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [recurring, setRecurring] = useState(false);
  const [maxIntervals, setMaxIntervals] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [expires, setExpires] = useState('');
  const [planIds, setPlanIds] = useState<string[]>([]);
  const save = useAction();

  const value =
    type === 'percentage'
      ? Number.isInteger(Number(amount)) && Number(amount) >= 1 && Number(amount) <= 100
        ? Number(amount)
        : null
      : toMinor(amount);

  return (
    <Row asChild className="flex-col flex-nowrap items-stretch gap-4">
      <form
        aria-label="New coupon"
        onSubmit={(e) => {
          e.preventDefault();
          if (value === null) return;
          void save.run(async () => {
            await api('/v1/admin/coupons', {
              body: {
                code,
                description,
                type,
                amount: value,
                currency: type === 'flat' ? currency.toUpperCase() : null,
                recurring,
                maxRecurringIntervals: recurring && maxIntervals ? Number(maxIntervals) : null,
                usageLimit: usageLimit ? Number(usageLimit) : null,
                // End of the chosen day, in the admin's time zone.
                expiresAt: expires ? new Date(`${expires}T23:59:59`).toISOString() : null,
                planIds,
              },
            });
            onSaved();
          });
        }}
      >
        <div className={grid}>
          <Field label="Code" hint="Letters and digits; stored upper-case.">
            <Input
              required
              minLength={3}
              maxLength={32}
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
          </Field>
          <Field label="Description" hint="Shown in Paddle.">
            <Input
              required
              maxLength={200}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </Field>
          <Field label="Type">
            <NativeSelect
              value={type}
              onChange={(e) => setType(e.target.value as 'percentage' | 'flat')}
            >
              <option value="percentage">Percentage</option>
              <option value="flat">Fixed amount</option>
            </NativeSelect>
          </Field>
          <Field label={type === 'percentage' ? 'Percent off (1–100)' : 'Amount off'}>
            <Input
              inputMode="decimal"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
          {type === 'flat' && (
            <Field label="Currency">
              <Input
                required
                pattern="[A-Za-z]{3}"
                maxLength={3}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </Field>
          )}
          <Field label="Usage limit" hint="Optional: total redemptions.">
            <Input
              type="number"
              min={1}
              value={usageLimit}
              onChange={(e) => setUsageLimit(e.target.value)}
            />
          </Field>
          <Field label="Expires" hint="Optional: last day it works.">
            <Input type="date" value={expires} onChange={(e) => setExpires(e.target.value)} />
          </Field>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Check label="Applies to renewals too" checked={recurring} onChange={setRecurring} />
          {recurring && (
            <Field
              label="For how many payments"
              hint="Empty = every renewal."
              className="w-[200px]"
            >
              <Input
                type="number"
                min={1}
                max={120}
                value={maxIntervals}
                onChange={(e) => setMaxIntervals(e.target.value)}
              />
            </Field>
          )}
        </div>
        <fieldset>
          <legend className="mb-2 text-[13px] text-muted-foreground">
            Plans (none ticked = every plan)
          </legend>
          <div className="flex flex-wrap gap-4">
            {plans.map((p) => (
              <Check
                key={p.id}
                label={p.name}
                checked={planIds.includes(p.id)}
                onChange={(on) =>
                  setPlanIds(on ? [...planIds, p.id] : planIds.filter((x) => x !== p.id))
                }
              />
            ))}
          </div>
        </fieldset>
        <ErrorNote problem={save.error} />
        <div className="flex gap-2.5">
          <AdminButton type="submit" disabled={save.busy || value === null}>
            {save.busy ? 'Creating…' : 'Create coupon'}
          </AdminButton>
          <AdminButton type="button" variant="outline" onClick={onCancel} disabled={save.busy}>
            Cancel
          </AdminButton>
        </div>
      </form>
    </Row>
  );
}

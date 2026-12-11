'use client';

import { useState } from 'react';
import { api, apiPage } from '../../lib/api';
import type { AdminCoupon, AdminPlan } from '../../lib/adminTypes';
import { longDate, money } from '../../lib/format';
import { Badge, Check, ErrorNote, Field, Pager, Panel, grid, query, toMinor, useAction, useLoad } from './ui';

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
          <select
            className="field"
            aria-label="Filter coupons"
            style={{ height: 40, width: 'auto' }}
            value={active}
            onChange={(e) => {
              setActive(e.target.value as ActiveFilter);
              setPage(1);
            }}
          >
            <option value="">All</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
          {!creating && (
            <button type="button" className="btn btn-light" onClick={() => setCreating(true)}>
              New coupon
            </button>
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
      <div className="scroll-x">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Code</th>
              <th scope="col">Discount</th>
              <th scope="col">Applies to</th>
              <th scope="col">Limits</th>
              <th scope="col">Status</th>
              <th scope="col">
                <span className="sr-only">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {coupons.loading && !coupons.data && (
              <tr>
                <td colSpan={6} className="sub">
                  Loading…
                </td>
              </tr>
            )}
            {coupons.data?.items.length === 0 && (
              <tr>
                <td colSpan={6} className="sub">
                  No coupons.
                </td>
              </tr>
            )}
            {coupons.data?.items.map((c) => (
              <tr key={c.id}>
                <td className="mono">{c.code}</td>
                <td>
                  {c.type === 'percentage'
                    ? `${c.amount}% off`
                    : `${money(Number(c.amount), c.currency ?? 'USD')} off`}
                  <div className="sub">
                    {c.recurring
                      ? c.maxRecurringIntervals
                        ? `first ${c.maxRecurringIntervals} payments`
                        : 'every payment'
                      : 'first payment'}
                  </div>
                </td>
                <td>{c.planIds.length ? c.planIds.map(planName).join(', ') : 'All plans'}</td>
                <td className="sub">
                  {c.usageLimit ? `${c.usageLimit} uses` : 'Unlimited'}
                  {c.expiresAt ? ` · until ${longDate(c.expiresAt)}` : ''}
                </td>
                <td>
                  <Badge value={c.isActive ? 'on' : 'off'} label={c.isActive ? 'Active' : 'Inactive'} />
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    className="btn btn-outline"
                    disabled={toggle.busy}
                    onClick={() => void setCouponActive(c)}
                  >
                    {c.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
    <form
      className="r"
      aria-label="New coupon"
      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 16 }}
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
      <div style={grid}>
        <Field label="Code" hint="Letters and digits; stored upper-case.">
          <input
            className="field mono"
            required
            minLength={3}
            maxLength={32}
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
          />
        </Field>
        <Field label="Description" hint="Shown in Paddle.">
          <input
            className="field"
            required
            maxLength={200}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </Field>
        <Field label="Type">
          <select
            className="field"
            value={type}
            onChange={(e) => setType(e.target.value as 'percentage' | 'flat')}
          >
            <option value="percentage">Percentage</option>
            <option value="flat">Fixed amount</option>
          </select>
        </Field>
        <Field label={type === 'percentage' ? 'Percent off (1–100)' : 'Amount off'}>
          <input
            className="field"
            inputMode="decimal"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        {type === 'flat' && (
          <Field label="Currency">
            <input
              className="field mono"
              required
              pattern="[A-Za-z]{3}"
              maxLength={3}
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            />
          </Field>
        )}
        <Field label="Usage limit" hint="Optional: total redemptions.">
          <input
            className="field"
            type="number"
            min={1}
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
          />
        </Field>
        <Field label="Expires" hint="Optional: last day it works.">
          <input
            className="field"
            type="date"
            value={expires}
            onChange={(e) => setExpires(e.target.value)}
          />
        </Field>
      </div>
      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}>
        <Check label="Applies to renewals too" checked={recurring} onChange={setRecurring} />
        {recurring && (
          <Field label="For how many payments" hint="Empty = every renewal." style={{ width: 200 }}>
            <input
              className="field"
              type="number"
              min={1}
              max={120}
              value={maxIntervals}
              onChange={(e) => setMaxIntervals(e.target.value)}
            />
          </Field>
        )}
      </div>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="sub" style={{ marginBottom: 8 }}>
          Plans (none ticked = every plan)
        </legend>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {plans.map((p) => (
            <Check
              key={p.id}
              label={p.name}
              checked={planIds.includes(p.id)}
              onChange={(on) => setPlanIds(on ? [...planIds, p.id] : planIds.filter((x) => x !== p.id))}
            />
          ))}
        </div>
      </fieldset>
      <ErrorNote problem={save.error} />
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="btn btn-light" disabled={save.busy || value === null}>
          {save.busy ? 'Creating…' : 'Create coupon'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={save.busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}

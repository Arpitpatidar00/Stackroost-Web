'use client';

import { useState } from 'react';
import { api } from '../../lib/api';
import type { AdminPlan, AdminPrice, AppContract } from '../../lib/adminTypes';
import { money } from '../../lib/format';
import { Badge, Check, ErrorNote, Field, Panel, grid, toMinor, useAction, useLoad } from './ui';

interface PlanDraft {
  key: string;
  name: string;
  description: string;
  rank: string;
  modules: string[];
  features: string[];
  isActive: boolean;
}

const emptyDraft = (rank: number): PlanDraft => ({
  key: '',
  name: '',
  description: '',
  rank: String(rank),
  modules: [],
  features: [],
  isActive: true,
});

const draftOf = (p: AdminPlan): PlanDraft => ({
  key: p.key,
  name: p.name,
  description: p.description,
  rank: String(p.rank),
  modules: p.modules,
  features: p.features,
  isActive: p.isActive,
});

/**
 * Plans are feature-based: each one grants a set of app modules and features
 * (ids from the backend's app contract). Prices are created in Paddle through
 * the API and mirrored; deactivating a price stops new sales only.
 */
export function PlansSection() {
  const plans = useLoad(() => api<AdminPlan[]>('/v1/admin/plans'), []);
  const contract = useLoad(() => api<AppContract>('/v1/admin/catalogue'), []);
  const [editing, setEditing] = useState<string | 'new' | null>(null);

  const list = plans.data ?? [];
  const nextRank = list.reduce((max, p) => Math.max(max, p.rank), 0) + 1;

  return (
    <Panel
      title="Plans"
      sub="What each plan unlocks in the app. Changes reach Macs at their next licence refresh (within ~6 h)."
      actions={
        editing === null && (
          <button type="button" className="btn btn-light" onClick={() => setEditing('new')}>
            New plan
          </button>
        )
      }
    >
      <ErrorNote problem={plans.error ?? contract.error} onRetry={plans.reload} />
      {plans.loading && !plans.data && <p className="sub">Loading…</p>}
      {editing === 'new' && contract.data && (
        <PlanForm
          contract={contract.data}
          initial={emptyDraft(nextRank)}
          onCancel={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            plans.reload();
          }}
        />
      )}
      {list.map((plan) =>
        editing === plan.id && contract.data ? (
          <PlanForm
            key={plan.id}
            planId={plan.id}
            contract={contract.data}
            initial={draftOf(plan)}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              plans.reload();
            }}
          />
        ) : (
          <PlanCard
            key={plan.id}
            plan={plan}
            onEdit={editing === null ? () => setEditing(plan.id) : undefined}
            onChanged={plans.reload}
          />
        )
      )}
      {plans.data && list.length === 0 && editing === null && (
        <p className="sub">No plans yet. Create one, then add its monthly and yearly prices.</p>
      )}
    </Panel>
  );
}

function PlanCard({
  plan,
  onEdit,
  onChanged,
}: {
  plan: AdminPlan;
  onEdit?: () => void;
  onChanged: () => void;
}) {
  const [addingPrice, setAddingPrice] = useState(false);
  const toggle = useAction();

  const setPriceActive = (price: AdminPrice) =>
    toggle.run(async () => {
      await api(`/v1/admin/prices/${price.id}`, {
        method: 'PATCH',
        body: { isActive: !price.isActive },
      });
      onChanged();
    });

  return (
    <article className="r" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 12 }}>
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 18 }}>{plan.name}</strong>
        <span className="mono sub">{plan.key}</span>
        <span className="sub">rank {plan.rank}</span>
        <Badge value={plan.isActive ? 'on' : 'off'} label={plan.isActive ? 'On sale' : 'Hidden'} />
        <span style={{ flex: 1 }} />
        {onEdit && (
          <button type="button" className="btn btn-outline" onClick={onEdit}>
            Edit
          </button>
        )}
      </div>
      {plan.description && <span className="sub">{plan.description}</span>}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} aria-label="Modules">
        {plan.modules.map((m) => (
          <span key={m} className="badge badge-muted mono">
            {m}
          </span>
        ))}
        {plan.features.map((f) => (
          <span key={f} className="badge badge-warning mono">
            {f}
          </span>
        ))}
      </div>
      <table className="tbl" aria-label={`${plan.name} prices`}>
        <thead>
          <tr>
            <th scope="col">Price</th>
            <th scope="col">Interval</th>
            <th scope="col">Paddle id</th>
            <th scope="col">Status</th>
            <th scope="col">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {plan.prices.length === 0 && (
            <tr>
              <td colSpan={5} className="sub">
                No prices: this plan isn't for sale until it has one.
              </td>
            </tr>
          )}
          {plan.prices.map((price) => (
            <tr key={price.id}>
              <td>{money(price.amountMinor, price.currency)}</td>
              <td>{price.interval}ly</td>
              <td className="mono sub">{price.paddlePriceId}</td>
              <td>
                <Badge value={price.isActive ? 'on' : 'off'} label={price.isActive ? 'Active' : 'Inactive'} />
              </td>
              <td style={{ textAlign: 'right' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={toggle.busy}
                  onClick={() => void setPriceActive(price)}
                >
                  {price.isActive ? 'Deactivate' : 'Activate'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ErrorNote problem={toggle.error} />
      {addingPrice ? (
        <PriceForm
          planId={plan.id}
          onCancel={() => setAddingPrice(false)}
          onSaved={() => {
            setAddingPrice(false);
            onChanged();
          }}
        />
      ) : (
        <div>
          <button type="button" className="btn btn-quiet" onClick={() => setAddingPrice(true)}>
            Add price
          </button>
        </div>
      )}
    </article>
  );
}

function PlanForm({
  planId,
  contract,
  initial,
  onCancel,
  onSaved,
}: {
  planId?: string;
  contract: AppContract;
  initial: PlanDraft;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [d, setD] = useState(initial);
  const save = useAction();
  const set = <K extends keyof PlanDraft>(k: K, v: PlanDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const toggleIn = (k: 'modules' | 'features', id: string, on: boolean) =>
    set(k, on ? [...d[k], id] : d[k].filter((x) => x !== id));

  const submit = () =>
    save.run(async () => {
      const common = {
        name: d.name,
        description: d.description,
        rank: Number(d.rank),
        modules: d.modules,
        features: d.features,
      };
      if (planId)
        await api(`/v1/admin/plans/${planId}`, {
          method: 'PATCH',
          body: { ...common, isActive: d.isActive },
        });
      else await api('/v1/admin/plans', { body: { key: d.key, ...common } });
      onSaved();
    });

  return (
    <form
      className="r"
      aria-label={planId ? `Edit ${initial.name}` : 'New plan'}
      style={{ flexDirection: 'column', alignItems: 'stretch', gap: 16 }}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <div style={grid}>
        <Field label="Key" hint={planId ? 'Sent to the app; fixed once created.' : 'lowercase slug, e.g. pro'}>
          <input
            className="field mono"
            value={d.key}
            disabled={!!planId}
            required
            pattern="[a-z][a-z0-9\-]{1,29}"
            onChange={(e) => set('key', e.target.value)}
          />
        </Field>
        <Field label="Name">
          <input
            className="field"
            value={d.name}
            required
            minLength={2}
            maxLength={60}
            onChange={(e) => set('name', e.target.value)}
          />
        </Field>
        <Field label="Rank" hint="Higher = upgrade.">
          <input
            className="field"
            type="number"
            min={1}
            max={1000}
            required
            value={d.rank}
            onChange={(e) => set('rank', e.target.value)}
          />
        </Field>
      </div>
      <Field label="Description">
        <input
          className="field"
          value={d.description}
          maxLength={500}
          onChange={(e) => set('description', e.target.value)}
        />
      </Field>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="sub" style={{ marginBottom: 8 }}>
          Modules ({d.modules.length} of {contract.modules.length})
          <button
            type="button"
            className="linkish"
            onClick={() => set('modules', d.modules.length === contract.modules.length ? [] : contract.modules)}
          >
            {d.modules.length === contract.modules.length ? 'Clear' : 'Select all'}
          </button>
        </legend>
        <div style={{ ...grid, gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
          {contract.modules.map((m) => (
            <Check
              key={m}
              mono
              label={m}
              checked={d.modules.includes(m)}
              onChange={(on) => toggleIn('modules', m, on)}
            />
          ))}
        </div>
      </fieldset>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend className="sub" style={{ marginBottom: 8 }}>
          Features (capabilities inside a module)
        </legend>
        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          {contract.features.map((f) => (
            <Check
              key={f}
              mono
              label={f}
              checked={d.features.includes(f)}
              onChange={(on) => toggleIn('features', f, on)}
            />
          ))}
        </div>
      </fieldset>
      {planId && (
        <Check
          label="On sale (shown on the pricing page)"
          checked={d.isActive}
          onChange={(on) => set('isActive', on)}
        />
      )}
      <ErrorNote problem={save.error} />
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="btn btn-light" disabled={save.busy || d.modules.length === 0}>
          {save.busy ? 'Saving…' : planId ? 'Save plan' : 'Create plan'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={save.busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function PriceForm({
  planId,
  onCancel,
  onSaved,
}: {
  planId: string;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [interval, setPriceInterval] = useState<'month' | 'year'>('month');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [trialDays, setTrialDays] = useState('');
  const save = useAction();
  const minor = toMinor(amount);

  return (
    <form
      aria-label="New price"
      style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      onSubmit={(e) => {
        e.preventDefault();
        if (minor === null) return;
        void save.run(async () => {
          await api(`/v1/admin/plans/${planId}/prices`, {
            body: {
              interval,
              amountMinor: minor,
              currency: currency.toUpperCase(),
              trialDays: trialDays ? Number(trialDays) : null,
            },
          });
          onSaved();
        });
      }}
    >
      <div style={grid}>
        <Field label="Interval">
          <select
            className="field"
            value={interval}
            onChange={(e) => setPriceInterval(e.target.value as 'month' | 'year')}
          >
            <option value="month">Monthly</option>
            <option value="year">Yearly</option>
          </select>
        </Field>
        <Field label="Amount" hint="e.g. 9 or 89.99">
          <input
            className="field"
            inputMode="decimal"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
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
        <Field label="Free trial (days)" hint="Optional, 1–90.">
          <input
            className="field"
            type="number"
            min={1}
            max={90}
            value={trialDays}
            onChange={(e) => setTrialDays(e.target.value)}
          />
        </Field>
      </div>
      <span className="sub">
        Creates the price in Paddle. Prices can't be edited later: add a new one and deactivate the old
        one (existing subscribers keep theirs).
      </span>
      <ErrorNote problem={save.error} />
      <div style={{ display: 'flex', gap: 10 }}>
        <button type="submit" className="btn btn-light" disabled={save.busy || minor === null}>
          {save.busy ? 'Creating…' : 'Create price'}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel} disabled={save.busy}>
          Cancel
        </button>
      </div>
    </form>
  );
}

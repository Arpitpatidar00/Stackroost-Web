'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import type { AdminPlan, AdminPrice, AppContract } from '@/lib/adminTypes';
import { money } from '@/lib/format';
import { Badge } from '@/components/ui/badge';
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
  grid,
  LinkButton,
  Panel,
  StatusBadge,
  SubText,
  toMinor,
  useAction,
  useLoad,
} from './ui';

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
          <AdminButton type="button" onClick={() => setEditing('new')}>
            New plan
          </AdminButton>
        )
      }
    >
      <ErrorNote problem={plans.error ?? contract.error} onRetry={plans.reload} />
      {plans.loading && !plans.data && <SubText>Loading…</SubText>}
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
        <SubText>No plans yet. Create one, then add its monthly and yearly prices.</SubText>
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
    <Row asChild className="flex-col flex-nowrap items-stretch gap-3">
      <article>
        <div className="flex flex-wrap items-center gap-2.5">
          <strong className="text-[18px]">{plan.name}</strong>
          <span className="font-mono text-[13px] text-muted-foreground">{plan.key}</span>
          <span className="text-[13px] text-muted-foreground">rank {plan.rank}</span>
          <StatusBadge
            value={plan.isActive ? 'on' : 'off'}
            label={plan.isActive ? 'On sale' : 'Hidden'}
          />
          <span className="flex-1" />
          {onEdit && (
            <AdminButton type="button" variant="outline" onClick={onEdit}>
              Edit
            </AdminButton>
          )}
        </div>
        {plan.description && (
          <span className="text-[13px] text-muted-foreground">{plan.description}</span>
        )}
        <div className="flex flex-wrap gap-1.5" aria-label="Modules">
          {plan.modules.map((m) => (
            <Badge key={m} variant="muted" className="font-mono">
              {m}
            </Badge>
          ))}
          {plan.features.map((f) => (
            <Badge key={f} variant="warning" className="font-mono">
              {f}
            </Badge>
          ))}
        </div>
        <Table aria-label={`${plan.name} prices`} containerClassName="overflow-x-visible">
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Price</TableHead>
              <TableHead scope="col">Interval</TableHead>
              <TableHead scope="col">Paddle id</TableHead>
              <TableHead scope="col">Status</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {plan.prices.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-[13px] text-muted-foreground">
                  No prices: this plan isn't for sale until it has one.
                </TableCell>
              </TableRow>
            )}
            {plan.prices.map((price) => (
              <TableRow key={price.id}>
                <TableCell>{money(price.amountMinor, price.currency)}</TableCell>
                <TableCell>{price.interval}ly</TableCell>
                <TableCell className="font-mono text-[13px] text-muted-foreground">
                  {price.paddlePriceId}
                </TableCell>
                <TableCell>
                  <StatusBadge
                    value={price.isActive ? 'on' : 'off'}
                    label={price.isActive ? 'Active' : 'Inactive'}
                  />
                </TableCell>
                <TableCell className="text-right">
                  <AdminButton
                    type="button"
                    variant="outline"
                    disabled={toggle.busy}
                    onClick={() => void setPriceActive(price)}
                  >
                    {price.isActive ? 'Deactivate' : 'Activate'}
                  </AdminButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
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
            <AdminButton type="button" variant="secondary" onClick={() => setAddingPrice(true)}>
              Add price
            </AdminButton>
          </div>
        )}
      </article>
    </Row>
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
    <Row asChild className="flex-col flex-nowrap items-stretch gap-4">
      <form
        aria-label={planId ? `Edit ${initial.name}` : 'New plan'}
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
      >
        <div className={grid}>
          <Field
            label="Key"
            hint={planId ? 'Sent to the app; fixed once created.' : 'lowercase slug, e.g. pro'}
          >
            <Input
              value={d.key}
              disabled={!!planId}
              required
              pattern="[a-z][a-z0-9\-]{1,29}"
              onChange={(e) => set('key', e.target.value)}
            />
          </Field>
          <Field label="Name">
            <Input
              value={d.name}
              required
              minLength={2}
              maxLength={60}
              onChange={(e) => set('name', e.target.value)}
            />
          </Field>
          <Field label="Rank" hint="Higher = upgrade.">
            <Input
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
          <Input
            value={d.description}
            maxLength={500}
            onChange={(e) => set('description', e.target.value)}
          />
        </Field>
        <fieldset>
          <legend className="mb-2 text-[13px] text-muted-foreground">
            Modules ({d.modules.length} of {contract.modules.length})
            <LinkButton
              onClick={() =>
                set('modules', d.modules.length === contract.modules.length ? [] : contract.modules)
              }
            >
              {d.modules.length === contract.modules.length ? 'Clear' : 'Select all'}
            </LinkButton>
          </legend>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2">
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
        <fieldset>
          <legend className="mb-2 text-[13px] text-muted-foreground">
            Features (capabilities inside a module)
          </legend>
          <div className="flex flex-wrap gap-4">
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
        <div className="flex gap-2.5">
          <AdminButton type="submit" disabled={save.busy || d.modules.length === 0}>
            {save.busy ? 'Saving…' : planId ? 'Save plan' : 'Create plan'}
          </AdminButton>
          <AdminButton type="button" variant="outline" onClick={onCancel} disabled={save.busy}>
            Cancel
          </AdminButton>
        </div>
      </form>
    </Row>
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
      className="flex flex-col gap-3"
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
      <div className={grid}>
        <Field label="Interval">
          <NativeSelect
            value={interval}
            onChange={(e) => setPriceInterval(e.target.value as 'month' | 'year')}
          >
            <option value="month">Monthly</option>
            <option value="year">Yearly</option>
          </NativeSelect>
        </Field>
        <Field label="Amount" hint="e.g. 9 or 89.99">
          <Input
            inputMode="decimal"
            required
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <Field label="Currency">
          <Input
            required
            pattern="[A-Za-z]{3}"
            maxLength={3}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          />
        </Field>
        <Field label="Free trial (days)" hint="Optional, 1–90.">
          <Input
            type="number"
            min={1}
            max={90}
            value={trialDays}
            onChange={(e) => setTrialDays(e.target.value)}
          />
        </Field>
      </div>
      <span className="text-[13px] text-muted-foreground">
        Creates the price in Paddle. Prices can't be edited later: add a new one and deactivate the
        old one (existing subscribers keep theirs).
      </span>
      <ErrorNote problem={save.error} />
      <div className="flex gap-2.5">
        <AdminButton type="submit" disabled={save.busy || minor === null}>
          {save.busy ? 'Creating…' : 'Create price'}
        </AdminButton>
        <AdminButton type="button" variant="outline" onClick={onCancel} disabled={save.busy}>
          Cancel
        </AdminButton>
      </div>
    </form>
  );
}

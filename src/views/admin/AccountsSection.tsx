'use client';

import { useState } from 'react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { api, apiPage } from '../../lib/api';
import type { AdminAccount, AdminAccountDetail } from '../../lib/adminTypes';
import { lastSeen, longDate } from '../../lib/format';
import { Badge, ErrorNote, Pager, Panel, dateTime, query, useAction, useLoad } from './ui';

export function AccountsSection({
  openId,
  onOpen,
  meId,
}: {
  openId: string | null;
  onOpen: (id: string | null) => void;
  meId: string;
}) {
  if (openId) return <AccountDetail id={openId} meId={meId} onBack={() => onOpen(null)} />;
  return <AccountList onOpen={onOpen} />;
}

function AccountList({ onOpen }: { onOpen: (id: string) => void }) {
  const [page, setPage] = useState(1);
  const [role, setRole] = useState<'' | 'user' | 'admin'>('');
  const [search, setSearch] = useState('');
  const [submitted, setSubmitted] = useState('');
  const accounts = useLoad(
    () => apiPage<AdminAccount>(`/v1/admin/accounts${query({ page, limit: 20, role, search: submitted })}`),
    [page, role, submitted]
  );

  return (
    <Panel
      title="Accounts"
      sub="Everyone who signed in on the website."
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
            placeholder="Email or name"
            aria-label="Search accounts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <select
            className="field"
            aria-label="Role"
            style={{ height: 40, width: 'auto' }}
            value={role}
            onChange={(e) => {
              setRole(e.target.value as '' | 'user' | 'admin');
              setPage(1);
            }}
          >
            <option value="">Any role</option>
            <option value="user">Users</option>
            <option value="admin">Admins</option>
          </select>
          <button type="submit" className="btn btn-outline">
            Search
          </button>
        </form>
      }
    >
      <ErrorNote problem={accounts.error} onRetry={accounts.reload} />
      <div className="scroll-x">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">Account</th>
              <th scope="col">Role</th>
              <th scope="col">Last sign-in</th>
              <th scope="col">Joined</th>
            </tr>
          </thead>
          <tbody>
            {accounts.loading && !accounts.data && (
              <tr>
                <td colSpan={4} className="sub">
                  Loading…
                </td>
              </tr>
            )}
            {accounts.data?.items.length === 0 && (
              <tr>
                <td colSpan={4} className="sub">
                  No accounts match.
                </td>
              </tr>
            )}
            {accounts.data?.items.map((a) => (
              <tr key={a.id}>
                <td>
                  <button type="button" className="linkish" onClick={() => onOpen(a.id)}>
                    {a.email}
                  </button>
                  {a.name && <div className="sub">{a.name}</div>}
                </td>
                <td>
                  <Badge value={a.role} />
                </td>
                <td>{dateTime(a.lastLoginAt)}</td>
                <td>{longDate(a.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager meta={accounts.data?.meta} onPage={setPage} />
    </Panel>
  );
}

type Confirm =
  | { kind: 'role'; role: 'user' | 'admin' }
  | { kind: 'license'; to: 'revoke' | 'restore' }
  | { kind: 'sessions' }
  | null;

function AccountDetail({ id, meId, onBack }: { id: string; meId: string; onBack: () => void }) {
  const detail = useLoad(() => api<AdminAccountDetail>(`/v1/admin/accounts/${id}`), [id]);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const act = useAction();
  const d = detail.data;

  const run = () => {
    if (!confirm) return;
    void act
      .run(async () => {
        if (confirm.kind === 'role')
          await api(`/v1/admin/accounts/${id}/role`, { method: 'PATCH', body: { role: confirm.role } });
        else if (confirm.kind === 'license')
          await api(`/v1/admin/accounts/${id}/license/${confirm.to}`, { method: 'POST' });
        else await api(`/v1/admin/accounts/${id}/sessions/revoke`, { method: 'POST' });
      })
      .then((ok) => {
        if (!ok) return;
        setNotice(
          confirm.kind === 'role'
            ? `Role set to ${confirm.role}. They were signed out everywhere.`
            : confirm.kind === 'license'
              ? confirm.to === 'revoke'
                ? 'Licence revoked: their Macs lock at the next refresh.'
                : 'Licence restored.'
              : 'Signed out of every browser.'
        );
        setConfirm(null);
        detail.reload();
      });
  };

  const copy: Record<string, { title: string; body: string; label: string; danger?: boolean }> = {
    'role:admin': {
      title: 'Make admin',
      body: 'Admins manage plans, prices, coupons, subscriptions, accounts and forced updates. Every action is audited.',
      label: 'Make admin',
      danger: true,
    },
    'role:user': {
      title: 'Remove admin',
      body: 'They lose admin access and are signed out everywhere.',
      label: 'Remove admin',
    },
    'license:revoke': {
      title: 'Revoke licence',
      body: 'Every Mac on this licence locks at its next refresh (within ~6 h), whatever their subscription says. Use for abuse or a leaked key.',
      label: 'Revoke licence',
      danger: true,
    },
    'license:restore': {
      title: 'Restore licence',
      body: 'The licence works again; their Macs unlock at the next refresh.',
      label: 'Restore licence',
    },
    sessions: {
      title: 'Sign out everywhere',
      body: 'Ends every website session for this account. The desktop app is not affected.',
      label: 'Sign out everywhere',
    },
  };
  const key = !confirm
    ? ''
    : confirm.kind === 'role'
      ? `role:${confirm.role}`
      : confirm.kind === 'license'
        ? `license:${confirm.to}`
        : 'sessions';
  const c = copy[key];

  return (
    <Panel
      title={d?.account.email ?? 'Account'}
      sub={d?.account.name ?? undefined}
      actions={
        <button type="button" className="btn btn-outline" onClick={onBack}>
          ← All accounts
        </button>
      }
    >
      <ErrorNote problem={detail.error} onRetry={detail.reload} />
      {notice && (
        <p role="status" className="sub" style={{ margin: 0, color: '#5BE08F' }}>
          {notice}
        </p>
      )}
      {detail.loading && !d && <p className="sub">Loading…</p>}
      {d && (
        <>
          <dl className="kv">
            <dt>Role</dt>
            <dd>
              <Badge value={d.account.role} />
            </dd>
            <dt>Account id</dt>
            <dd className="mono">{d.account.id}</dd>
            <dt>Joined</dt>
            <dd>{longDate(d.account.createdAt)}</dd>
            <dt>Last sign-in</dt>
            <dd>{dateTime(d.account.lastLoginAt)}</dd>
            <dt>Plan</dt>
            <dd>
              {d.plan ? (
                <>
                  {d.plan.name} <span className="sub">({d.plan.modules.length} modules)</span>
                </>
              ) : (
                <span className="sub">None: everything locked</span>
              )}
            </dd>
            <dt>Subscription</dt>
            <dd>
              {d.subscription ? (
                <>
                  <Badge value={d.subscription.status} />{' '}
                  <span className="mono sub">{d.subscription.id}</span>
                  {d.subscription.currentPeriodEndsAt && (
                    <span className="sub"> · period ends {longDate(d.subscription.currentPeriodEndsAt)}</span>
                  )}
                  {d.subscription.scheduledChange && (
                    <div className="sub">
                      Scheduled: {d.subscription.scheduledChange.action}
                      {d.subscription.scheduledChange.effectiveAt
                        ? ` on ${longDate(d.subscription.scheduledChange.effectiveAt)}`
                        : ''}
                    </div>
                  )}
                  {d.subscription.pendingPlanChange && (
                    <div className="sub">Switching to {d.subscription.pendingPlanChange.plan} at renewal</div>
                  )}
                </>
              ) : (
                <span className="sub">None</span>
              )}
            </dd>
            <dt>Licence</dt>
            <dd>
              {d.license ? (
                <>
                  <Badge value={d.license.status} /> <span className="mono">{d.license.keyPreview}</span>
                  <span className="sub">
                    {' '}
                    · {d.license.devices.length} of {d.license.maxDevices} Macs
                  </span>
                </>
              ) : (
                <span className="sub">Not issued yet</span>
              )}
            </dd>
          </dl>

          {d.license && d.license.devices.length > 0 && (
            <div className="scroll-x">
              <table className="tbl" aria-label="Macs">
                <thead>
                  <tr>
                    <th scope="col">Mac</th>
                    <th scope="col">App version</th>
                    <th scope="col">Seen</th>
                  </tr>
                </thead>
                <tbody>
                  {d.license.devices.map((dev) => (
                    <tr key={dev.id}>
                      <td>{dev.name}</td>
                      <td className="mono">{dev.appVersion}</td>
                      <td className="sub">{lastSeen(dev.lastSeenAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {d.account.role === 'user' ? (
              <button type="button" className="btn btn-outline" onClick={() => setConfirm({ kind: 'role', role: 'admin' })}>
                Make admin
              </button>
            ) : (
              d.account.id !== meId && (
                <button type="button" className="btn btn-outline" onClick={() => setConfirm({ kind: 'role', role: 'user' })}>
                  Remove admin
                </button>
              )
            )}
            {d.license &&
              (d.license.status === 'active' ? (
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={() => setConfirm({ kind: 'license', to: 'revoke' })}
                >
                  Revoke licence
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setConfirm({ kind: 'license', to: 'restore' })}
                >
                  Restore licence
                </button>
              ))}
            <button type="button" className="btn btn-outline" onClick={() => setConfirm({ kind: 'sessions' })}>
              Sign out everywhere
            </button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirm !== null}
        title={c?.title ?? ''}
        confirmLabel={c?.label ?? ''}
        danger={c?.danger}
        busy={act.busy}
        error={act.error?.message ?? null}
        onClose={() => {
          setConfirm(null);
          act.clear();
        }}
        onConfirm={run}
      >
        {c?.body}
      </ConfirmDialog>
    </Panel>
  );
}

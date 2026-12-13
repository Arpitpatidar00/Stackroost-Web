'use client';

import { useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { api, apiPage } from '@/lib/api';
import type { AdminAccount, AdminAccountDetail } from '@/lib/adminTypes';
import { lastSeen, longDate } from '@/lib/format';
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
import { cn } from '@/lib/utils';
import {
  AdminButton,
  dateTime,
  disabledButtons,
  ErrorNote,
  filterControl,
  LinkButton,
  Notice,
  Pager,
  Panel,
  query,
  StatusBadge,
  SubText,
  useAction,
  useLoad,
} from './ui';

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
    () =>
      apiPage<AdminAccount>(
        `/v1/admin/accounts${query({ page, limit: 20, role, search: submitted })}`
      ),
    [page, role, submitted]
  );

  return (
    <Panel
      title="Accounts"
      sub="Everyone who signed in on the website."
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
            placeholder="Email or name"
            aria-label="Search accounts"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <NativeSelect
            aria-label="Role"
            className={filterControl}
            value={role}
            onChange={(e) => {
              setRole(e.target.value as '' | 'user' | 'admin');
              setPage(1);
            }}
          >
            <option value="">Any role</option>
            <option value="user">Users</option>
            <option value="admin">Admins</option>
          </NativeSelect>
          <AdminButton type="submit" variant="outline">
            Search
          </AdminButton>
        </form>
      }
    >
      <ErrorNote problem={accounts.error} onRetry={accounts.reload} />
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">Account</TableHead>
            <TableHead scope="col">Role</TableHead>
            <TableHead scope="col">Last sign-in</TableHead>
            <TableHead scope="col">Joined</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {accounts.loading && !accounts.data && (
            <TableRow>
              <TableCell colSpan={4} className="text-[13px] text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          )}
          {accounts.data?.items.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className="text-[13px] text-muted-foreground">
                No accounts match.
              </TableCell>
            </TableRow>
          )}
          {accounts.data?.items.map((a) => (
            <TableRow key={a.id}>
              <TableCell>
                <LinkButton inTable onClick={() => onOpen(a.id)}>
                  {a.email}
                </LinkButton>
                {a.name && <div className="text-[13px] text-muted-foreground">{a.name}</div>}
              </TableCell>
              <TableCell>
                <StatusBadge value={a.role} />
              </TableCell>
              <TableCell>{dateTime(a.lastLoginAt)}</TableCell>
              <TableCell>{longDate(a.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pager meta={accounts.data?.meta} onPage={setPage} />
    </Panel>
  );
}

const kvValue = 'm-0 min-w-0 lte-560:mb-2.5';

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
          await api(`/v1/admin/accounts/${id}/role`, {
            method: 'PATCH',
            body: { role: confirm.role },
          });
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
        <AdminButton type="button" variant="outline" onClick={onBack}>
          ← All accounts
        </AdminButton>
      }
    >
      <ErrorNote problem={detail.error} onRetry={detail.reload} />
      {notice && <Notice>{notice}</Notice>}
      {detail.loading && !d && <SubText>Loading…</SubText>}
      {d && (
        <>
          <dl className="m-0 grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2.5 text-[15px] lte-560:grid-cols-1 lte-560:gap-1">
            <dt className="text-muted-foreground">Role</dt>
            <dd className={kvValue}>
              <StatusBadge value={d.account.role} />
            </dd>
            <dt className="text-muted-foreground">Account id</dt>
            <dd className={cn(kvValue, 'font-mono')}>{d.account.id}</dd>
            <dt className="text-muted-foreground">Joined</dt>
            <dd className={kvValue}>{longDate(d.account.createdAt)}</dd>
            <dt className="text-muted-foreground">Last sign-in</dt>
            <dd className={kvValue}>{dateTime(d.account.lastLoginAt)}</dd>
            <dt className="text-muted-foreground">Plan</dt>
            <dd className={kvValue}>
              {d.plan ? (
                <>
                  {d.plan.name}{' '}
                  <span className="text-[13px] text-muted-foreground">
                    ({d.plan.modules.length} modules)
                  </span>
                </>
              ) : (
                <span className="text-[13px] text-muted-foreground">None: everything locked</span>
              )}
            </dd>
            <dt className="text-muted-foreground">Subscription</dt>
            <dd className={kvValue}>
              {d.subscription ? (
                <>
                  <StatusBadge value={d.subscription.status} />{' '}
                  <span className="font-mono text-[13px] text-muted-foreground">
                    {d.subscription.id}
                  </span>
                  {d.subscription.currentPeriodEndsAt && (
                    <span className="text-[13px] text-muted-foreground">
                      {' '}
                      · period ends {longDate(d.subscription.currentPeriodEndsAt)}
                    </span>
                  )}
                  {d.subscription.scheduledChange && (
                    <div className="text-[13px] text-muted-foreground">
                      Scheduled: {d.subscription.scheduledChange.action}
                      {d.subscription.scheduledChange.effectiveAt
                        ? ` on ${longDate(d.subscription.scheduledChange.effectiveAt)}`
                        : ''}
                    </div>
                  )}
                  {d.subscription.pendingPlanChange && (
                    <div className="text-[13px] text-muted-foreground">
                      Switching to {d.subscription.pendingPlanChange.plan} at renewal
                    </div>
                  )}
                </>
              ) : (
                <span className="text-[13px] text-muted-foreground">None</span>
              )}
            </dd>
            <dt className="text-muted-foreground">Licence</dt>
            <dd className={kvValue}>
              {d.license ? (
                <>
                  <StatusBadge value={d.license.status} />{' '}
                  <span className="font-mono">{d.license.keyPreview}</span>
                  <span className="text-[13px] text-muted-foreground">
                    {' '}
                    · {d.license.devices.length} of {d.license.maxDevices} Macs
                  </span>
                </>
              ) : (
                <span className="text-[13px] text-muted-foreground">Not issued yet</span>
              )}
            </dd>
          </dl>

          {d.license && d.license.devices.length > 0 && (
            <Table aria-label="Macs">
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Mac</TableHead>
                  <TableHead scope="col">App version</TableHead>
                  <TableHead scope="col">Seen</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {d.license.devices.map((dev) => (
                  <TableRow key={dev.id}>
                    <TableCell>{dev.name}</TableCell>
                    <TableCell className="font-mono">{dev.appVersion}</TableCell>
                    <TableCell className="text-[13px] text-muted-foreground">
                      {lastSeen(dev.lastSeenAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}

          <div className="flex flex-wrap gap-2">
            {d.account.role === 'user' ? (
              <AdminButton
                type="button"
                variant="outline"
                onClick={() => setConfirm({ kind: 'role', role: 'admin' })}
              >
                Make admin
              </AdminButton>
            ) : (
              d.account.id !== meId && (
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={() => setConfirm({ kind: 'role', role: 'user' })}
                >
                  Remove admin
                </AdminButton>
              )
            )}
            {d.license &&
              (d.license.status === 'active' ? (
                <AdminButton
                  type="button"
                  variant="destructive"
                  onClick={() => setConfirm({ kind: 'license', to: 'revoke' })}
                >
                  Revoke licence
                </AdminButton>
              ) : (
                <AdminButton
                  type="button"
                  variant="outline"
                  onClick={() => setConfirm({ kind: 'license', to: 'restore' })}
                >
                  Restore licence
                </AdminButton>
              ))}
            <AdminButton
              type="button"
              variant="outline"
              onClick={() => setConfirm({ kind: 'sessions' })}
            >
              Sign out everywhere
            </AdminButton>
          </div>
        </>
      )}

      <ConfirmDialog
        open={confirm !== null}
        title={c?.title ?? ''}
        confirmLabel={c?.label ?? ''}
        danger={c?.danger}
        className={disabledButtons}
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

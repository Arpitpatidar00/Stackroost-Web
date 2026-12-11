'use client';

import { useState } from 'react';
import { apiPage } from '../../lib/api';
import type { AuditEntry } from '../../lib/adminTypes';
import { ErrorNote, Pager, Panel, dateTime, query, useLoad } from './ui';

const TARGETS = ['account', 'license', 'plan', 'price', 'coupon', 'subscription', 'app_version_policy'];

/** Every admin action, newest first (append-only on the server). */
export function AuditSection({ meId }: { meId: string }) {
  const [page, setPage] = useState(1);
  const [targetType, setTargetType] = useState('');
  const [mine, setMine] = useState(false);
  const log = useLoad(
    () =>
      apiPage<AuditEntry>(
        `/v1/admin/audit-log${query({ page, limit: 25, targetType, actorId: mine ? meId : undefined })}`
      ),
    [page, targetType, mine]
  );

  return (
    <Panel
      title="Audit log"
      sub="Who changed what, when, and from where."
      actions={
        <>
          <select
            className="field"
            aria-label="Target"
            style={{ height: 40, width: 'auto' }}
            value={targetType}
            onChange={(e) => {
              setTargetType(e.target.value);
              setPage(1);
            }}
          >
            <option value="">Everything</option>
            {TARGETS.map((t) => (
              <option key={t} value={t}>
                {t.replaceAll('_', ' ')}
              </option>
            ))}
          </select>
          <label className="sub" style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <input
              type="checkbox"
              checked={mine}
              onChange={(e) => {
                setMine(e.target.checked);
                setPage(1);
              }}
            />
            Only mine
          </label>
        </>
      }
    >
      <ErrorNote problem={log.error} onRetry={log.reload} />
      <div className="scroll-x">
        <table className="tbl">
          <thead>
            <tr>
              <th scope="col">When</th>
              <th scope="col">Action</th>
              <th scope="col">Target</th>
              <th scope="col">By</th>
              <th scope="col">Details</th>
            </tr>
          </thead>
          <tbody>
            {log.loading && !log.data && (
              <tr>
                <td colSpan={5} className="sub">
                  Loading…
                </td>
              </tr>
            )}
            {log.data?.items.length === 0 && (
              <tr>
                <td colSpan={5} className="sub">
                  Nothing recorded.
                </td>
              </tr>
            )}
            {log.data?.items.map((e) => (
              <tr key={e.id}>
                <td style={{ whiteSpace: 'nowrap' }}>{dateTime(e.createdAt)}</td>
                <td className="mono">{e.action}</td>
                <td>
                  {e.targetType.replaceAll('_', ' ')} <span className="mono sub">{e.targetId}</span>
                </td>
                <td className="mono sub">
                  {e.actorId === meId ? 'you' : e.actorId}
                  {e.ip ? ` · ${e.ip}` : ''}
                </td>
                <td>
                  <code className="mono sub" style={{ fontSize: 12, wordBreak: 'break-word' }}>
                    {JSON.stringify(e.metadata)}
                  </code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager meta={log.data?.meta} onPage={setPage} />
    </Panel>
  );
}

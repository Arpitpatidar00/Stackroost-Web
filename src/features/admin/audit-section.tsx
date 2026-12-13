'use client';

import { useState } from 'react';
import { apiPage } from '@/lib/api';
import type { AuditEntry } from '@/lib/adminTypes';
import { NativeSelect } from '@/components/ui/native-select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { dateTime, ErrorNote, filterControl, Pager, Panel, query, useLoad } from './ui';

const TARGETS = [
  'account',
  'license',
  'plan',
  'price',
  'coupon',
  'subscription',
  'app_version_policy',
];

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
          <NativeSelect
            aria-label="Target"
            className={filterControl}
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
          </NativeSelect>
          <label className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <input
              type="checkbox"
              className="accent-ember"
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
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead scope="col">When</TableHead>
            <TableHead scope="col">Action</TableHead>
            <TableHead scope="col">Target</TableHead>
            <TableHead scope="col">By</TableHead>
            <TableHead scope="col">Details</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {log.loading && !log.data && (
            <TableRow>
              <TableCell colSpan={5} className="text-[13px] text-muted-foreground">
                Loading…
              </TableCell>
            </TableRow>
          )}
          {log.data?.items.length === 0 && (
            <TableRow>
              <TableCell colSpan={5} className="text-[13px] text-muted-foreground">
                Nothing recorded.
              </TableCell>
            </TableRow>
          )}
          {log.data?.items.map((e) => (
            <TableRow key={e.id}>
              <TableCell className="whitespace-nowrap">{dateTime(e.createdAt)}</TableCell>
              <TableCell className="font-mono">{e.action}</TableCell>
              <TableCell>
                {e.targetType.replaceAll('_', ' ')}{' '}
                <span className="font-mono text-[13px] text-muted-foreground">{e.targetId}</span>
              </TableCell>
              <TableCell className="font-mono text-[13px] text-muted-foreground">
                {e.actorId === meId ? 'you' : e.actorId}
                {e.ip ? ` · ${e.ip}` : ''}
              </TableCell>
              <TableCell>
                <code className="font-mono text-[12px] [word-break:break-word] text-muted-foreground">
                  {JSON.stringify(e.metadata)}
                </code>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Pager meta={log.data?.meta} onPage={setPage} />
    </Panel>
  );
}

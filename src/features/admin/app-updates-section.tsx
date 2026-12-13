'use client';

import { useEffect, useState } from 'react';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { api } from '@/lib/api';
import type { VersionPolicy } from '@/lib/adminTypes';
import { config } from '@/lib/config';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Row } from '@/components/shared/page';
import {
  AdminButton,
  dateTime,
  disabledButtons,
  ErrorNote,
  Field,
  grid,
  Notice,
  Panel,
  useAction,
  useLoad,
} from './ui';

const SEMVER = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;

/** Numeric compare of the x.y.z core (pre-releases sort below their release, as on the server). */
function below(a: string, b: string): boolean {
  const parse = (v: string) => {
    const [core = '', pre] = v.split('+')[0]!.split(/-(.*)/s);
    return { nums: core.split('.').map(Number), pre: pre ?? null };
  };
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) {
    const d = (x.nums[i] ?? 0) - (y.nums[i] ?? 0);
    if (d !== 0) return d < 0;
  }
  return x.pre !== null && y.pre === null;
}

/**
 * Forced updates. Builds below `minimumVersion` block themselves (within ~6 h,
 * at once on next launch) and the licence API answers 426 to them.
 */
export function AppUpdatesSection() {
  const policy = useLoad(() => api<VersionPolicy | null>('/v1/admin/app-versions/macos'), []);
  const [minimum, setMinimum] = useState('');
  const [latest, setLatest] = useState('');
  const [message, setMessage] = useState('');
  const [confirming, setConfirming] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const save = useAction();
  const current = policy.data;

  useEffect(() => {
    if (policy.loading) return;
    setMinimum(current?.minimumVersion ?? '');
    setLatest(current?.latestVersion ?? config.appVersion);
    setMessage(current?.message ?? '');
  }, [policy.loading, current]);

  const minOk = SEMVER.test(minimum.trim());
  const latestOk = latest.trim() === '' || SEMVER.test(latest.trim());
  const order = minOk && latestOk && latest.trim() !== '' && below(latest.trim(), minimum.trim());
  const raising = minOk && (!current || below(current.minimumVersion, minimum.trim()));
  const unchanged =
    !!current &&
    current.minimumVersion === minimum.trim() &&
    (current.latestVersion ?? '') === latest.trim() &&
    (current.message ?? '') === message.trim();
  const valid = minOk && latestOk && !order && !unchanged;

  const submit = () =>
    void save
      .run(async () => {
        await api('/v1/admin/app-versions/macos', {
          method: 'PUT',
          body: {
            minimumVersion: minimum.trim(),
            latestVersion: latest.trim() || null,
            message: message.trim() || null,
          },
        });
      })
      .then((ok) => {
        if (!ok) return;
        setConfirming(false);
        setNotice(
          'Saved. Running apps pick it up within ~6 h; old builds are refused by the licence API now.'
        );
        policy.reload();
      });

  return (
    <Panel
      title="App updates"
      sub="Force every Mac below a version to update before it can be used."
    >
      <ErrorNote problem={policy.error} onRetry={policy.reload} />
      {notice && <Notice>{notice}</Notice>}
      <Row className="flex-col items-start gap-1">
        <span className="text-[13px] text-muted-foreground">Enforced now (macOS)</span>
        {policy.loading ? (
          <span className="text-[13px] text-muted-foreground">Loading…</span>
        ) : current ? (
          <>
            <strong className="font-mono text-[20px]">≥ {current.minimumVersion}</strong>
            <span className="text-[13px] text-muted-foreground">
              Latest {current.latestVersion ?? '—'} · updated {dateTime(current.updatedAt)}
            </span>
          </>
        ) : (
          <strong>No minimum: every build may run.</strong>
        )}
      </Row>

      <form
        aria-label="Version policy"
        className="flex flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          if (raising) setConfirming(true);
          else submit();
        }}
      >
        <div className={grid}>
          <Field label="Minimum version" hint="Older builds must update. e.g. 1.4.0">
            <Input
              required
              value={minimum}
              aria-invalid={minimum !== '' && !minOk}
              onChange={(e) => setMinimum(e.target.value)}
            />
          </Field>
          <Field label="Latest version" hint="Shown on the update screen (optional).">
            <Input
              value={latest}
              aria-invalid={!latestOk || order}
              onChange={(e) => setLatest(e.target.value)}
            />
          </Field>
        </div>
        <Field
          label="Message"
          hint="Plain text on the update screen, up to 280 characters (optional)."
        >
          <Textarea maxLength={280} value={message} onChange={(e) => setMessage(e.target.value)} />
        </Field>
        {minimum !== '' && !minOk && (
          <p role="alert" className="m-0 text-[13px] text-destructive">
            Use a semantic version like 1.4.0.
          </p>
        )}
        {order && (
          <p role="alert" className="m-0 text-[13px] text-destructive">
            The latest version can't be older than the minimum.
          </p>
        )}
        <ErrorNote problem={save.error} />
        <div>
          <AdminButton type="submit" disabled={!valid || save.busy}>
            {save.busy ? 'Saving…' : 'Save policy'}
          </AdminButton>
        </div>
      </form>

      <ConfirmDialog
        open={confirming}
        title={`Require ${minimum.trim()} or later?`}
        confirmLabel="Force the update"
        danger
        className={disabledButtons}
        typeToConfirm={minimum.trim()}
        busy={save.busy}
        error={save.error?.message ?? null}
        onClose={() => setConfirming(false)}
        onConfirm={submit}
      >
        Every Mac on an older build is blocked until it updates, and the licence API refuses those
        builds straight away. Publish {minimum.trim()} to the signed update feed{' '}
        <strong>before</strong> you raise the minimum, or users will have nothing to update to.
      </ConfirmDialog>
    </Panel>
  );
}

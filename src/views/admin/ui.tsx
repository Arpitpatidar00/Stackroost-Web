'use client';

import { useCallback, useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { ApiError, signInPath, type PageMeta } from '../../lib/api';

export interface Problem {
  code: string;
  message: string;
}

export const toProblem = (e: unknown): Problem =>
  e instanceof ApiError
    ? { code: e.code, message: e.message }
    : { code: 'INTERNAL', message: 'Something went wrong. Please try again.' };

/** Loads data for a section; `reload()` re-runs it (after a change or a retry). */
export function useLoad<T>(load: () => Promise<T>, deps: readonly unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let live = true;
    setLoading(true);
    load().then(
      (d) => {
        if (!live) return;
        setData(d);
        setError(null);
        setLoading(false);
      },
      (e: unknown) => {
        if (!live) return;
        setError(toProblem(e));
        setLoading(false);
      }
    );
    return () => {
      live = false;
    };
    // `deps` is the caller's dependency list.
  }, [...deps, tick]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { data, error, loading, reload };
}

/** Runs one mutation at a time, keeping its error for the form or dialog that started it. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Problem | null>(null);
  const run = async (action: () => Promise<void>): Promise<boolean> => {
    setBusy(true);
    setError(null);
    try {
      await action();
      return true;
    } catch (e) {
      setError(toProblem(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, run, clear: () => setError(null) };
}

/** An error line; an expired admin sign-in gets a way back in. */
export function ErrorNote({ problem, onRetry }: { problem: Problem | null; onRetry?: () => void }) {
  if (!problem) return null;
  return (
    <p role="alert" style={{ margin: 0, fontSize: 14, color: '#FF5A5F' }}>
      {problem.message}{' '}
      {problem.code === 'REAUTH_REQUIRED' ? (
        <a href={signInPath('/admin')} style={{ color: '#F4F1EC', textDecoration: 'underline' }}>
          Sign in again
        </a>
      ) : (
        onRetry && (
          <button type="button" className="linkish" onClick={onRetry}>
            Try again
          </button>
        )
      )}
    </p>
  );
}

export function Panel({
  title,
  sub,
  actions,
  children,
}: {
  title: string;
  sub?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="card glass" aria-label={title}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 240px', display: 'flex', flexDirection: 'column', gap: 4 }}>
          <h2 className="ct" style={{ margin: 0 }}>
            {title}
          </h2>
          {sub && <span className="sub">{sub}</span>}
        </div>
        {actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
      </div>
      {children}
    </section>
  );
}

export function Field({
  label,
  hint,
  children,
  style,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  style?: CSSProperties;
}) {
  return (
    <label
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        fontSize: 13,
        color: '#A8A3A0',
        minWidth: 0,
        ...style,
      }}
    >
      {label}
      {children}
      {hint && <span style={{ fontSize: 12 }}>{hint}</span>}
    </label>
  );
}

export function Check({
  label,
  checked,
  onChange,
  mono,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  mono?: boolean;
}) {
  return (
    <label
      className={mono ? 'mono' : undefined}
      style={{ display: 'inline-flex', gap: 8, alignItems: 'center', fontSize: 14 }}
    >
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export const grid: CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 14,
};

export function Pager({ meta, onPage }: { meta: PageMeta | undefined; onPage: (p: number) => void }) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <nav
      aria-label="Pages"
      style={{ display: 'flex', gap: 10, alignItems: 'center', justifyContent: 'flex-end' }}
    >
      <button
        type="button"
        className="btn btn-outline"
        disabled={meta.page <= 1}
        onClick={() => onPage(meta.page - 1)}
      >
        Previous
      </button>
      <span className="sub">
        Page {meta.page} of {meta.pages} · {meta.total} total
      </span>
      <button
        type="button"
        className="btn btn-outline"
        disabled={meta.page >= meta.pages}
        onClick={() => onPage(meta.page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

const STATUS_TONE: Record<string, string> = {
  active: 'badge-success',
  trialing: 'badge-success',
  past_due: 'badge-danger',
  paused: 'badge-warning',
  canceled: 'badge-muted',
  revoked: 'badge-danger',
  admin: 'badge-warning',
  user: 'badge-muted',
  on: 'badge-success',
  off: 'badge-muted',
};

export function Badge({ value, label }: { value: string; label?: string }) {
  return (
    <span className={`badge ${STATUS_TONE[value] ?? 'badge-muted'}`}>
      {label ?? value.replace('_', ' ')}
    </span>
  );
}

export const dateTime = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleString(undefined, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

/** `?a=1&b=…` from the set (non-empty) values. */
export const query = (params: Record<string, string | number | boolean | undefined>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== '') q.set(k, String(v));
  const s = q.toString();
  return s ? `?${s}` : '';
};

/** Major-unit text ("9.99") → minor units (999); null when it isn't a positive amount. */
export const toMinor = (text: string): number | null => {
  const n = Number(text.trim());
  return Number.isFinite(n) && n > 0 ? Math.round(n * 100) : null;
};

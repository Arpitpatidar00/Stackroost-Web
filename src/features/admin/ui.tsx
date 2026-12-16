'use client';

import { useCallback, useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardDescription, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { ApiError, signInPath, type PageMeta } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Routes } from '@/lib/routes';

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

/** Disabled buttons in the console read as blocked, not just dimmed. */
export const disabledButtons =
  '[&_[data-slot=button]:disabled]:cursor-not-allowed [&_[data-slot=button]:disabled]:opacity-50';

/** A console button: the shadcn Button with the console's disabled look. */
export function AdminButton({ className, ...props }: ComponentProps<typeof Button>) {
  return (
    <Button
      className={cn('disabled:cursor-not-allowed disabled:opacity-50', className)}
      {...props}
    />
  );
}

/** Underlined text button; `inTable` drops the gap it keeps after a sentence. */
export function LinkButton({
  className,
  inTable,
  ...props
}: ComponentProps<typeof Button> & { inTable?: boolean }) {
  return (
    <Button
      type="button"
      variant="link"
      className={cn('whitespace-normal', inTable ? 'text-left' : 'ml-2', className)}
      {...props}
    />
  );
}

/** Small muted paragraph (loading and empty states). */
export function SubText({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('my-[1em] text-[13px] text-muted-foreground', className)} {...props} />;
}

/** One-line success note after an action. */
export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="m-0 text-[13px] text-success">
      {children}
    </p>
  );
}

/** An error line; an expired admin sign-in gets a way back in. */
export function ErrorNote({ problem, onRetry }: { problem: Problem | null; onRetry?: () => void }) {
  if (!problem) return null;
  return (
    <p role="alert" className="m-0 text-[14px] text-destructive">
      {problem.message}{' '}
      {problem.code === 'REAUTH_REQUIRED' ? (
        <a
          href={signInPath(Routes.Admin)}
          className="text-foreground underline hover:text-foreground"
        >
          Sign in again
        </a>
      ) : (
        onRetry && <LinkButton onClick={onRetry}>Try again</LinkButton>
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
    <Card asChild aria-label={title}>
      <section>
        <div className="flex flex-wrap items-start gap-3">
          <div className="flex flex-[1_1_240px] flex-col gap-1">
            <CardTitle>{title}</CardTitle>
            {sub && <CardDescription>{sub}</CardDescription>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </section>
    </Card>
  );
}

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Label
      className={cn('flex min-w-0 flex-col gap-1.5 text-[13px] text-muted-foreground', className)}
    >
      {label}
      {children}
      {hint && <span className="text-[12px]">{hint}</span>}
    </Label>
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
    <label className={cn('inline-flex items-center gap-2 text-[14px]', mono && 'font-mono')}>
      <input
        type="checkbox"
        className="accent-ember"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

/** Form fields, as many 180px+ columns as fit. */
export const grid = 'grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-3.5';

/** A filter control in a panel's actions. */
export const filterControl = 'h-10 w-auto';

export function Pager({
  meta,
  onPage,
}: {
  meta: PageMeta | undefined;
  onPage: (p: number) => void;
}) {
  if (!meta || meta.pages <= 1) return null;
  return (
    <nav aria-label="Pages" className="flex items-center justify-end gap-2.5">
      <AdminButton
        variant="outline"
        type="button"
        disabled={meta.page <= 1}
        onClick={() => onPage(meta.page - 1)}
      >
        Previous
      </AdminButton>
      <span className="text-[13px] text-muted-foreground">
        Page {meta.page} of {meta.pages} · {meta.total} total
      </span>
      <AdminButton
        variant="outline"
        type="button"
        disabled={meta.page >= meta.pages}
        onClick={() => onPage(meta.page + 1)}
      >
        Next
      </AdminButton>
    </nav>
  );
}

const STATUS_TONE: Record<string, ComponentProps<typeof Badge>['variant']> = {
  active: 'success',
  trialing: 'success',
  past_due: 'destructive',
  paused: 'warning',
  canceled: 'muted',
  revoked: 'destructive',
  admin: 'warning',
  user: 'muted',
  on: 'success',
  off: 'muted',
};

/** A status as a coloured badge (`past_due` → "past due"). */
export function StatusBadge({ value, label }: { value: string; label?: string }) {
  return <Badge variant={STATUS_TONE[value] ?? 'muted'}>{label ?? value.replace('_', ' ')}</Badge>;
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

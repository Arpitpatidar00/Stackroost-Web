import type { ReactNode } from 'react';
import { Centered } from '@/components/shared/page';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';

/** Opens the Paddle customer portal. */
export function PortalButton({
  busy,
  onClick,
  label,
}: {
  busy: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <Button
      type="button"
      variant="line"
      size="pill"
      className="h-10"
      onClick={onClick}
      disabled={busy}
    >
      {busy ? 'Opening…' : label}
    </Button>
  );
}

/** A notice above the account: an optional action and a dismiss button. */
export function Notice({
  children,
  tone,
  action,
  onDismiss,
}: {
  children: ReactNode;
  tone?: 'danger';
  action?: ReactNode;
  onDismiss?: () => void;
}) {
  return (
    <Alert
      variant={tone === 'danger' ? 'destructive' : 'default'}
      className="flex flex-wrap items-center gap-3.5"
    >
      <span className="flex-[1_1_260px]">{children}</span>
      {action}
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={onDismiss}
          className="size-8 cursor-pointer rounded-full border-none bg-transparent text-[18px] text-muted-foreground"
        >
          ×
        </button>
      )}
    </Alert>
  );
}

export function AccountCentered({ children }: { children: ReactNode }) {
  return <Centered className="min-h-[50vh] p-6">{children}</Centered>;
}

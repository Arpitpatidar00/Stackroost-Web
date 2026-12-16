import { useState, type ReactNode } from 'react';
import { Centered } from '@/components/shared/page';
import { Alert } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import type { Me } from '@/lib/types';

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
          className="size-8 cursor-pointer rounded-full border-none bg-transparent text-[18px] text-muted-foreground hover:bg-white/8 hover:text-foreground"
        >
          ×
        </button>
      )}
    </Alert>
  );
}

/** Round avatar for the account sidebar header, falling back to the user's initial. */
export function AccountAvatar({ me }: { me: Me['account'] }) {
  const [failed, setFailed] = useState(false);
  const initial = (me.name?.trim() || me.email || '?').charAt(0).toUpperCase();
  return (
    <span
      aria-hidden="true"
      className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full border border-ember-light/45 bg-ember/18 text-[13px] font-semibold text-ember-light"
    >
      {me.avatarUrl && !failed ? (
        <img
          src={me.avatarUrl}
          alt=""
          width={36}
          height={36}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="block size-full object-cover"
        />
      ) : (
        initial
      )}
    </span>
  );
}

export function AccountCentered({ children }: { children: ReactNode }) {
  return <Centered className="min-h-[50vh] p-6">{children}</Centered>;
}

'use client';

import { useEffect, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';

interface Props {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  /** Destructive actions get the red button. */
  danger?: boolean;
  /** When set, the confirm button stays disabled until this exact text is typed. */
  typeToConfirm?: string;
  busy?: boolean;
  error?: string | null;
  /** Extra classes for the dialog sheet. */
  className?: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Modal confirmation (focus trap, Esc to close unless busy). */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  danger,
  typeToConfirm,
  busy,
  error,
  className,
  onConfirm,
  onClose,
}: Props) {
  const [typed, setTyped] = useState('');

  useEffect(() => {
    if (open) setTyped('');
  }, [open]);

  const blocked = busy || (typeToConfirm !== undefined && typed.trim() !== typeToConfirm);

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next && !busy) onClose();
      }}
    >
      <DialogContent
        className={className}
        onOpenAutoFocus={(e) => {
          // Like a native modal dialog: the first control gets focus, with its focus ring showing.
          const first = (e.currentTarget as HTMLElement | null)?.querySelector<HTMLElement>(
            'input, button:not(:disabled)'
          );
          if (!first) return;
          e.preventDefault();
          first.focus({ focusVisible: true } as FocusOptions);
        }}
        onEscapeKeyDown={(e) => {
          if (busy) e.preventDefault();
        }}
        onInteractOutside={(e) => e.preventDefault()}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!blocked) onConfirm();
          }}
          className="flex flex-col gap-4"
        >
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription asChild>
            <div>{children}</div>
          </DialogDescription>
          {typeToConfirm !== undefined && (
            <label className="flex flex-col gap-2 text-[14px] text-muted-foreground">
              <span>
                Type <strong className="text-foreground">{typeToConfirm}</strong> to confirm
              </span>
              <Input
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </label>
          )}
          {error && (
            <p role="alert" className="m-0 text-[14px] text-destructive">
              {error}
            </p>
          )}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" variant={danger ? 'destructive' : 'default'} disabled={blocked}>
              {busy ? 'Working…' : confirmLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

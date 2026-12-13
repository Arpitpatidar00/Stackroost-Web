import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Rounded panel. `plain` drops the frosted surface for cards that paint their own. */
function Card({
  className,
  plain = false,
  asChild = false,
  ...props
}: ComponentProps<'div'> & { plain?: boolean; asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      data-slot="card"
      className={cn(
        'flex min-w-0 flex-col gap-4 rounded-card p-7',
        !plain && 'panel text-card-foreground',
        className
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: ComponentProps<'h2'>) {
  return (
    <h2
      data-slot="card-title"
      className={cn('m-0 text-[20px] font-semibold tracking-[-0.01em]', className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: ComponentProps<'span'>) {
  return (
    <span
      data-slot="card-description"
      className={cn('text-[13px] text-muted-foreground', className)}
      {...props}
    />
  );
}

export { Card, CardDescription, CardTitle };

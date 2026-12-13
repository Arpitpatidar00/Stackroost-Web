import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva('rounded-full px-2.5 py-1 text-[12px] font-medium', {
  variants: {
    variant: {
      success: 'bg-success/14 text-success',
      warning: 'bg-ember/16 text-ember-light',
      muted: 'bg-muted text-muted-foreground',
      destructive: 'bg-destructive/14 text-destructive',
    },
  },
  defaultVariants: { variant: 'muted' },
});

function Badge({
  className,
  variant,
  asChild = false,
  ...props
}: ComponentProps<'span'> & VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';
  return (
    <Comp data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };

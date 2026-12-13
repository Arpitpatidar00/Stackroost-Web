import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const alertVariants = cva('rounded-[22px] border bg-card px-5 py-3.5 text-[15px] shadow-panel', {
  variants: {
    variant: {
      default: 'border-ember/40',
      destructive: 'border-destructive/45',
    },
  },
  defaultVariants: { variant: 'default' },
});

/** A notice on a frosted panel: ember edge for information, red for problems. */
function Alert({
  className,
  variant,
  ...props
}: ComponentProps<'div'> & VariantProps<typeof alertVariants>) {
  return (
    <div
      data-slot="alert"
      role={variant === 'destructive' ? 'alert' : 'status'}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Alert, alertVariants };

'use client';

import { Progress as ProgressPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** A thin ember meter; the fill is `value / max`, rounded to a whole percent. */
function Progress({
  className,
  value = 0,
  max = 100,
  ...props
}: Omit<ComponentProps<typeof ProgressPrimitive.Root>, 'value'> & { value?: number }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <ProgressPrimitive.Root
      data-slot="progress"
      value={value}
      max={max > 0 ? max : undefined}
      className={cn('h-2 overflow-hidden rounded-full bg-white/7', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        className="h-2 bg-ember"
        style={{ width: `${String(pct)}%` }}
      />
    </ProgressPrimitive.Root>
  );
}

export { Progress };

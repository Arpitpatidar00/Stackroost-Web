import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** A native <select> styled as a field, keeping the system menu and chevron. */
function NativeSelect({ className, ...props }: ComponentProps<'select'>) {
  return (
    <select
      data-slot="native-select"
      className={cn(
        'h-11 w-full appearance-auto rounded-lg border border-input bg-white/5 px-3.5 text-[15px] text-foreground disabled:opacity-60',
        className
      )}
      {...props}
    />
  );
}

export { NativeSelect };

import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        'h-20 w-full resize-y rounded-lg border border-input bg-white/5 p-3 text-[15px] text-foreground disabled:opacity-60',
        className
      )}
      {...props}
    />
  );
}

export { Textarea };

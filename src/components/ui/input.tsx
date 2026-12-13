import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const inputVariants = cva('w-full text-foreground disabled:opacity-60', {
  variants: {
    variant: {
      default:
        'h-11 rounded-lg border border-input bg-white/5 px-3.5 text-[15px] aria-invalid:border-destructive',
      /** Paper theme: a single ink rule under the text. */
      underline:
        'h-12 rounded-none border-0 border-b-[1.5px] border-b-input bg-transparent px-0.5 text-[18px] transition-[border-color] duration-200 focus:border-b-foreground focus:outline-none aria-invalid:border-b-destructive',
    },
  },
  defaultVariants: { variant: 'default' },
});

function Input({
  className,
  variant,
  type,
  ...props
}: ComponentProps<'input'> & VariantProps<typeof inputVariants>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Input, inputVariants };

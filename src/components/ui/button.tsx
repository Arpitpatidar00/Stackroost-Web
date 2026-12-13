import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  'inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent font-medium disabled:cursor-default disabled:opacity-55',
  {
    variants: {
      variant: {
        /** Light pill: the primary action on dark surfaces. */
        default: 'bg-primary text-primary-foreground hover:text-primary-foreground',
        /** Hairline outline. */
        outline:
          'border-input bg-transparent text-foreground hover:bg-accent hover:text-foreground',
        /** Slightly stronger outline used by the pricing and account pages. */
        line: 'border-white/16 bg-transparent text-foreground hover:bg-accent hover:text-foreground',
        /** Quiet filled button. */
        secondary: 'bg-secondary text-secondary-foreground hover:text-secondary-foreground',
        /** Red outline for destructive actions. */
        destructive: 'border-destructive bg-transparent text-destructive hover:text-destructive',
        /** Dark pill on the light glow panels. */
        ink: 'bg-ink text-cream hover:text-cream',
        /** Frosted pill on the light glow panels. */
        frost: 'border-[0.5px] border-ink/15 bg-white/55 text-ink hover:text-ink',
        /** Bare: no fill or border change (segmented toggles). */
        ghost: 'bg-transparent text-muted-foreground',
        /** Underlined text button. */
        link: 'h-auto rounded-none border-0 bg-transparent p-0 font-normal text-foreground underline underline-offset-3 hover:text-foreground',
      },
      size: {
        default: 'h-10 px-[18px] text-[14px]',
        lg: 'h-12 px-[18px] text-[16px]',
        pill: 'h-11 px-5 text-[15px]',
        xl: 'h-[52px] px-7 text-[16px]',
        none: '',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'button';
  return (
    <Comp
      data-slot="button"
      className={cn(
        buttonVariants({ variant, size: variant === 'link' ? 'none' : size }),
        className
      )}
      {...props}
    />
  );
}

export { Button, buttonVariants };

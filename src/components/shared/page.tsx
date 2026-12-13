import Link from 'next/link';
import { Slot } from 'radix-ui';
import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Icon } from './icon';

/** Page column of the app pages (pricing, account, admin, legal). */
export function Container({
  className,
  asChild = false,
  ...props
}: ComponentProps<'div'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'div';
  return <Comp className={cn('mx-auto max-w-[1200px] px-6', className)} {...props} />;
}

/** Ember kicker above a section heading. */
export function Eyebrow({ className, ...props }: ComponentProps<'p'>) {
  return <p className={cn('m-0 text-[17px] font-medium text-ember-light', className)} {...props} />;
}

/** Section heading (an h2 by default; `asChild` for an h1). */
export function SectionHeading({
  className,
  asChild = false,
  ...props
}: ComponentProps<'h2'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'h2';
  return (
    <Comp
      className={cn(
        'm-0 text-[length:clamp(34px,4.5vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]',
        className
      )}
      {...props}
    />
  );
}

export function Lead({ className, ...props }: ComponentProps<'p'>) {
  return (
    <p
      className={cn('m-0 text-[18px] leading-[1.55] text-muted-foreground', className)}
      {...props}
    />
  );
}

/** Small secondary text. */
export function Muted({
  className,
  asChild = false,
  ...props
}: ComponentProps<'span'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'span';
  return <Comp className={cn('text-[13px] text-muted-foreground', className)} {...props} />;
}

/** A soft row inside a card (a Mac, a stat, a plan). */
export function Row({
  className,
  asChild = false,
  ...props
}: ComponentProps<'div'> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : 'div';
  return (
    <Comp
      className={cn(
        'flex min-w-0 flex-wrap items-center gap-3 rounded-[18px] bg-white/4 px-4 py-3.5',
        className
      )}
      {...props}
    />
  );
}

const chip =
  'inline-flex h-8 items-center gap-[7px] rounded-full border-[0.5px] border-white/12 bg-white/6 pr-3 pl-1.5 text-[13px] font-medium text-foreground transition-[background,border-color] duration-[180ms] ease-[ease]';
const chipLink = 'hover:border-white/22 hover:bg-white/10 hover:text-foreground';

/** Module chip: an ember bubble (icon or number) and a label, linking to the module or section. */
export function ModuleChip({
  href,
  icon,
  className,
  bubbleClassName,
  children,
}: {
  href: string;
  icon: ReactNode;
  className?: string;
  bubbleClassName?: string;
  children: ReactNode;
}) {
  const classes = cn(chip, chipLink, className);
  const bubble = (
    <i
      className={cn(
        'flex size-[22px] items-center justify-center rounded-full bg-ember/16 text-ember-light not-italic',
        bubbleClassName
      )}
    >
      {icon}
    </i>
  );
  return href.startsWith('#') ? (
    <a href={href} className={classes}>
      {bubble}
      {children}
    </a>
  ) : (
    <Link href={href} className={classes}>
      {bubble}
      {children}
    </Link>
  );
}

export function ModuleIcon({ svg }: { svg: string }) {
  return <Icon svg={svg} size={13} />;
}

/** Frosted vertical section nav (account, admin); a row of chips on narrow screens. */
export function SideNav({ className, ...props }: ComponentProps<'nav'>) {
  return (
    <nav
      className={cn(
        'flex flex-col gap-0.5 rounded-card panel p-2.5 lte-760:max-w-none! lte-760:flex-row! lte-760:flex-wrap',
        className
      )}
      {...props}
    />
  );
}

export const sideNavItem =
  'flex cursor-pointer items-center gap-2.5 rounded-full border-none bg-transparent px-4 py-[11px] text-left text-[15px] text-muted-foreground hover:bg-white/6 hover:text-foreground aria-[current=true]:bg-white/10 aria-[current=true]:text-foreground';

/** Centred message block (loading, redirecting, errors). */
export function Centered({ className, ...props }: ComponentProps<'div'>) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3.5 text-center text-muted-foreground',
        className
      )}
      {...props}
    />
  );
}

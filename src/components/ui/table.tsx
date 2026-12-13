'use client';

import { createContext, useContext, type ComponentProps } from 'react';
import { cn } from '@/lib/utils';

/** Whether a cell sits in the table head (head cells get the small muted label style). */
const InHeader = createContext(false);

/** A table in a horizontally scrolling container (`containerClassName` styles the container). */
function Table({
  className,
  containerClassName,
  ...props
}: ComponentProps<'table'> & { containerClassName?: string }) {
  return (
    <div data-slot="table-container" className={cn('w-full overflow-x-auto', containerClassName)}>
      <table
        data-slot="table"
        className={cn('w-full border-collapse text-left text-[14px]', className)}
        {...props}
      />
    </div>
  );
}

function TableHeader(props: ComponentProps<'thead'>) {
  return (
    <InHeader.Provider value={true}>
      <thead data-slot="table-header" {...props} />
    </InHeader.Provider>
  );
}

function TableBody(props: ComponentProps<'tbody'>) {
  return <tbody data-slot="table-body" {...props} />;
}

/** The last row of a head or body has no rule under it. */
function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return (
    <tr
      data-slot="table-row"
      className={cn('last:[&>td]:border-b-0 last:[&>th]:border-b-0', className)}
      {...props}
    />
  );
}

const cell = 'border-b border-white/6 px-[18px] py-3.5';

function TableHead({ className, ...props }: ComponentProps<'th'>) {
  const inHeader = useContext(InHeader);
  return (
    <th
      data-slot="table-head"
      className={cn(cell, inHeader && 'text-[13px] font-medium text-muted-foreground', className)}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return <td data-slot="table-cell" className={cn(cell, className)} {...props} />;
}

export { Table, TableBody, TableCell, TableHead, TableHeader, TableRow };

import Link from 'next/link';
import { Fragment } from 'react';
import { Container, Eyebrow, SectionHeading } from '@/components/shared/page';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { MODULES, MODULE_GROUPS, includesModule } from '@/lib/modules';
import type { Plan } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Routes, routeTo } from '@/lib/routes';

const groupHead = 'pt-[22px] pb-2 text-[13px] font-medium text-ember-light border-b-0';

/** Module-by-module comparison of the plans on sale. */
export function CompareTable({ plans, maxDevices }: { plans: Plan[]; maxDevices: number }) {
  const featured = (i: number) => i === plans.length - 1 && plans.length > 1;
  return (
    <Container asChild>
      <section className="pb-24">
        <div className="mb-7 flex flex-wrap items-end gap-5">
          <div className="flex flex-[1_1_420px] flex-col gap-3.5">
            <Eyebrow>Compare plans</Eyebrow>
            <SectionHeading>What's in each plan.</SectionHeading>
          </div>
          <Link href={Routes.Features} className="text-[17px]">
            See every feature ›
          </Link>
        </div>
        <Table containerClassName="panel rounded-card px-2 pt-1 pb-2" className="min-w-[560px]">
          <TableHeader>
            <TableRow>
              <TableHead scope="col" className="w-[60%]">
                Module
              </TableHead>
              {plans.map((p, i) => (
                <TableHead
                  key={p.key}
                  scope="col"
                  className={cn(featured(i) && 'text-ember-light')}
                >
                  {p.name}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {MODULE_GROUPS.map((group) => (
              <Fragment key={group}>
                <TableRow>
                  <TableHead colSpan={plans.length + 1} scope="colgroup" className={groupHead}>
                    {group}
                  </TableHead>
                </TableRow>
                {MODULES.filter((m) => m.group === group).map((m) => (
                  <TableRow key={m.anchor}>
                    <TableHead scope="row" className="font-normal">
                      <Link
                        href={routeTo(Routes.Features, m.anchor)}
                        className="text-foreground hover:text-foreground"
                      >
                        {m.label}
                      </Link>
                    </TableHead>
                    {plans.map((p) =>
                      includesModule(p.modules, m) ? (
                        <TableCell key={p.key} className="text-success">
                          <svg
                            className="inline align-baseline"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            role="img"
                            aria-label="Included"
                          >
                            <path d="M20 6 9 17l-5-5" />
                          </svg>
                        </TableCell>
                      ) : (
                        <TableCell key={p.key} className="text-muted-foreground/50">
                          <span aria-hidden="true">—</span>
                          <span className="sr-only">Not included</span>
                        </TableCell>
                      )
                    )}
                  </TableRow>
                ))}
              </Fragment>
            ))}
            <TableRow>
              <TableHead colSpan={plans.length + 1} scope="colgroup" className={groupHead}>
                Licence
              </TableHead>
            </TableRow>
            <TableRow>
              <TableHead scope="row" className="font-normal">
                Macs per licence
              </TableHead>
              {plans.map((p) => (
                <TableCell key={p.key} className="font-mono">
                  {maxDevices}
                </TableCell>
              ))}
            </TableRow>
          </TableBody>
        </Table>
      </section>
    </Container>
  );
}

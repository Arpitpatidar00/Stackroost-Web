'use client';

import { useEffect, useState } from 'react';
import { Muted } from '@/components/shared/page';
import { Badge } from '@/components/ui/badge';
import { Card, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ApiError, api } from '@/lib/api';
import { longDate, money } from '@/lib/format';
import type { Invoice, Invoices } from '@/lib/types';
import { PortalButton } from './parts';

const errorMessage = (e: unknown) =>
  e instanceof ApiError ? e.message : 'Something went wrong. Please try again.';

const INVOICE_STATUS: Record<
  Invoice['status'],
  { label: string; tone: 'success' | 'muted' | 'destructive' }
> = {
  paid: { label: 'Paid', tone: 'success' },
  due: { label: 'Due', tone: 'muted' },
  past_due: { label: 'Past due', tone: 'destructive' },
};

const textButton = 'cursor-pointer border-none bg-none p-0 text-[14px] text-ember-light';

/** Recent invoices and the card on file (live from Paddle via the API); everything else is in the portal. */
export function BillingCard({
  hasSubscription,
  portalBusy,
  onPortal,
}: {
  hasSubscription: boolean;
  portalBusy: boolean;
  onPortal: () => void;
}) {
  const [state, setState] = useState<
    { state: 'loading' } | { state: 'error' } | { state: 'ready'; data: Invoices }
  >({ state: 'loading' });
  const [opening, setOpening] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);

  useEffect(() => {
    let live = true;
    api<Invoices>('/v1/billing/invoices').then(
      (data) => live && setState({ state: 'ready', data }),
      () => live && setState({ state: 'error' })
    );
    return () => {
      live = false;
    };
  }, []);

  const openPdf = async (id: string) => {
    // Open the tab now, inside the click, so popup blockers allow it; point it at the PDF when the link arrives.
    const tab = window.open('', '_blank');
    setOpening(id);
    setPdfError(null);
    try {
      const { url } = await api<{ url: string }>(
        `/v1/billing/invoices/${encodeURIComponent(id)}/pdf`
      );
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else location.assign(url);
    } catch (e) {
      tab?.close();
      setPdfError(errorMessage(e));
    } finally {
      setOpening(null);
    }
  };

  const card = state.state === 'ready' ? state.data.card : null;
  const invoices = state.state === 'ready' ? state.data.invoices : [];

  return (
    <Card asChild>
      <section id="billing">
        <div className="flex flex-wrap items-center gap-3">
          <CardTitle>Billing</CardTitle>
          {card ? (
            <span className="ml-auto flex items-center gap-2.5 rounded-[14px] bg-white/5 px-3.5 py-2">
              <span className="rounded-[6px] bg-white/10 px-2 py-[3px] font-mono text-[11px] uppercase">
                {card.brand.replace(/_/g, ' ')}
              </span>
              <span className="text-[14px]">ending {card.last4}</span>
              <button type="button" onClick={onPortal} disabled={portalBusy} className={textButton}>
                {portalBusy ? 'Opening…' : 'Update'}
              </button>
            </span>
          ) : (
            hasSubscription && (
              <span className="ml-auto">
                <PortalButton busy={portalBusy} onClick={onPortal} label="Manage billing" />
              </span>
            )
          )}
        </div>
        {pdfError && (
          <p role="alert" className="m-0 text-[14px] text-destructive">
            {pdfError}
          </p>
        )}
        {state.state === 'loading' && (
          <Muted asChild className="m-0 text-[15px]">
            <p>Loading invoices…</p>
          </Muted>
        )}
        {state.state === 'error' && (
          <Muted asChild className="m-0 text-[15px] leading-[1.55]">
            <p>
              Your invoices couldn’t be loaded right now.
              {hasSubscription ? ' Manage billing shows them all.' : ''}
            </p>
          </Muted>
        )}
        {state.state === 'ready' && invoices.length === 0 && (
          <Muted asChild className="m-0 text-[15px]">
            <p>No invoices yet.</p>
          </Muted>
        )}
        {invoices.length > 0 && (
          <Table
            containerClassName="rounded-[18px] border border-white/8"
            className="min-w-[560px]"
          >
            <TableHeader>
              <TableRow>
                <TableHead scope="col">Date</TableHead>
                <TableHead scope="col">Description</TableHead>
                <TableHead scope="col">Amount</TableHead>
                <TableHead scope="col">Status</TableHead>
                <TableHead scope="col">
                  <span className="sr-only">Invoice</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invoices.map((inv) => {
                const st = INVOICE_STATUS[inv.status];
                return (
                  <TableRow key={inv.id}>
                    <TableCell className="font-mono">{longDate(inv.billedAt)}</TableCell>
                    <TableCell>{inv.description}</TableCell>
                    <TableCell className="font-mono">
                      {money(Number(inv.amount), inv.currency)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={st.tone} className="whitespace-nowrap">
                        {st.label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <button
                        type="button"
                        aria-label={`Invoice PDF, ${longDate(inv.billedAt)}`}
                        onClick={() => void openPdf(inv.id)}
                        disabled={opening !== null}
                        className={`${textButton} whitespace-nowrap`}
                      >
                        {opening === inv.id ? 'Opening…' : 'PDF ›'}
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
        {invoices.length > 0 && hasSubscription && (
          <Muted>Older invoices and receipts are in Manage billing.</Muted>
        )}
      </section>
    </Card>
  );
}

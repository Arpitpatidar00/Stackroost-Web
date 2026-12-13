import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { PricingPage } from '@/features/pricing/pricing-page';

export const metadata: Metadata = {
  title: 'Pricing — Stackroost',
};

export default function PricingRoute() {
  return (
    <AppShell>
      <PricingPage />
    </AppShell>
  );
}

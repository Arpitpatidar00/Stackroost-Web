import type { Metadata } from 'next';
import { AppShell } from '../../components/AppShell';
import { PricingPage } from '../../views/PricingPage';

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

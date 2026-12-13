import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { FeaturesPage } from '@/features/marketing/features-page';

export const metadata: Metadata = {
  title: 'Features — Stackroost',
};

export default function FeaturesRoute() {
  return (
    <AppShell>
      <FeaturesPage />
    </AppShell>
  );
}

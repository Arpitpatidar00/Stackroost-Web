import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { HomePage } from '@/features/marketing/home-page';

export const metadata: Metadata = {
  title: 'Stackroost — your local stack and servers in one window',
};

export default function HomeRoute() {
  return (
    <AppShell home>
      <HomePage />
    </AppShell>
  );
}

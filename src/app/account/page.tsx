import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { AccountPage } from '@/features/account/account-page';

export const metadata: Metadata = {
  title: 'Account — Stackroost',
};

export default function AccountRoute() {
  return (
    <AppShell>
      <AccountPage />
    </AppShell>
  );
}

import type { Metadata } from 'next';
import { AppShell } from '../../components/AppShell';
import { AccountPage } from '../../views/AccountPage';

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

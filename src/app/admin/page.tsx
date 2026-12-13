import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { AdminPage } from '@/features/admin/admin-page';

export const metadata: Metadata = {
  title: 'Admin — Stackroost',
  robots: { index: false, follow: false },
};

export default function AdminRoute() {
  return (
    <AppShell>
      <AdminPage />
    </AppShell>
  );
}

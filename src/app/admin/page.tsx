import type { Metadata } from 'next';
import { AppShell } from '../../components/AppShell';
import { AdminPage } from '../../views/admin/AdminPage';
import '../../styles/admin.css';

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

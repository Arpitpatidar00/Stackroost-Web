import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { DocsPage } from '@/features/docs/docs-page';

export const metadata: Metadata = {
  title: 'Docs — Stackroost',
};

export default function DocsRoute() {
  return (
    <AppShell>
      <DocsPage />
    </AppShell>
  );
}

import type { Metadata } from 'next';
import Link from 'next/link';
import { AppShell } from '@/components/layout/app-shell';
import { Button } from '@/components/ui/button';
import { Routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Page not found — Stackroost',
};

export default function NotFound() {
  return (
    <AppShell>
      <div className="mx-auto flex max-w-[640px] flex-col items-center gap-[18px] px-6 py-[140px] text-center">
        <p className="m-0 font-mono text-muted-foreground">404</p>
        <h1 className="m-0 text-[48px] font-semibold tracking-[-0.03em]">
          This page doesn’t exist
        </h1>
        <Button asChild size="lg">
          <Link href={Routes.Home}>Back to home</Link>
        </Button>
      </div>
    </AppShell>
  );
}

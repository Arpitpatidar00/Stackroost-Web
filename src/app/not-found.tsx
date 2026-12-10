import type { Metadata } from 'next';
import Link from 'next/link';
import { AppShell } from '../components/AppShell';

export const metadata: Metadata = {
  title: 'Page not found — Stackroost',
};

export default function NotFound() {
  return (
    <AppShell>
      <div
        style={{
          maxWidth: 640,
          margin: '0 auto',
          padding: '140px 24px',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <p className="mono" style={{ margin: 0, color: '#A8A3A0' }}>
          404
        </p>
        <h1 style={{ margin: 0, fontSize: 48, fontWeight: 600, letterSpacing: '-0.03em' }}>
          This page doesn’t exist
        </h1>
        <Link href="/" className="btn btn-light btn-lg">
          Back to home
        </Link>
      </div>
    </AppShell>
  );
}

import type { Metadata } from 'next';
import { ConnectAppPage } from '@/features/auth/connect-app-page';

export const metadata: Metadata = {
  title: 'Connect the app — Stackroost',
  robots: { index: false, follow: false },
};

export default function ConnectRoute() {
  return <ConnectAppPage />;
}

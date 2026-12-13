import type { Metadata } from 'next';
import { EmailLinkPage } from '@/features/auth/email-link-page';

export const metadata: Metadata = {
  title: 'Signing in — Stackroost',
};

export default function EmailLoginRoute() {
  return <EmailLinkPage />;
}

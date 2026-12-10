import type { Metadata } from 'next';
import { EmailLinkPage } from '../../../views/SignInPage';

export const metadata: Metadata = {
  title: 'Signing in — Stackroost',
};

export default function EmailLoginRoute() {
  return <EmailLinkPage />;
}

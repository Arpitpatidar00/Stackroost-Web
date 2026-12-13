import type { Metadata } from 'next';
import { SignInPage } from '@/features/auth/sign-in-page';

export const metadata: Metadata = {
  title: 'Sign in — Stackroost',
};

export default function LoginRoute() {
  return <SignInPage />;
}

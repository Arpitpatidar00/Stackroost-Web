import type { Metadata } from 'next';
import { SignInPage } from '../../views/SignInPage';

export const metadata: Metadata = {
  title: 'Sign in — Stackroost',
};

export default function LoginRoute() {
  return <SignInPage />;
}

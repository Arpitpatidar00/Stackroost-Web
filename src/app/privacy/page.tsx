import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { LegalPage, type LegalSection } from '@/components/shared/legal-page';
import { config } from '@/lib/config';
import { Routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Privacy Policy — Stackroost',
};

const SECTIONS: LegalSection[] = [
  {
    id: 'local-first',
    num: '01',
    title: 'Local-first by architecture',
    paragraphs: [
      'Stackroost is built to keep your development environment on your own machine. Your Homebrew services, local ports, Docker containers, database tables and rows, SSH host keys, terminal output, and Claude chat archives stay on your Mac.',
      'We do not upload your source code, environment files, database contents, or local diagnostics to Stackroost servers.',
    ],
  },
  {
    id: 'data-collected',
    num: '02',
    title: 'Information we collect',
    paragraphs: [
      `When you create an account or subscribe on the website, ${config.company} stores only the minimum information required to authenticate you, enforce seat limits, and sync your subscription:`,
    ],
    bullets: [
      'Account identity: your email address, optional display name, Google account identifier (if you sign in with Google), and your Google profile image URL.',
      'Licence & device seats: your licence status and the device names, Stackroost app version, and last-seen timestamps of Macs you explicitly activate.',
      'Billing metadata: subscription status, plan tier, renewal dates, and invoice identifiers synced from Paddle. Stackroost never receives or stores your raw card number.',
      'Security & rate-limit logs: short-lived request IDs, IP addresses for abuse/rate-limit protection, and audit entries for sensitive account actions.',
    ],
  },
  {
    id: 'how-used',
    num: '03',
    title: 'How we use this information',
    paragraphs: [
      'We use your information strictly to run Stackroost’s authentication, licensing, and billing flows:',
    ],
    bullets: [
      'Signing you into your Account page via Google OIDC or single-use emailed sign-in links.',
      'Issuing, refreshing, and revoking signed offline licence tokens for your activated Macs.',
      'Delivering transactional emails (sign-in links and licence keys) and responding to support requests.',
      'Preventing credential brute-forcing, rate-limit abuse, and fraudulent activations.',
    ],
  },
  {
    id: 'cookies',
    num: '04',
    title: 'Cookies & browser storage',
    paragraphs: [
      'We use only strictly necessary, HTTP-only security cookies to keep you signed in and protect OAuth/CSRF flows (`sr_session` / `__Host-sr_session` and the short-lived `sr_oauth` state cookie).',
      'We do not run third-party advertising trackers, analytics pixels, or cross-site marketing cookies.',
    ],
  },
  {
    id: 'processors',
    num: '05',
    title: 'Service providers we rely on',
    paragraphs: [
      'We never sell or rent your personal information. To operate accounts, payments, and email delivery, we share only the minimum required data with these processors:',
    ],
    bullets: [
      'Google (Identity): verifies your identity when you choose "Continue with Google".',
      'Paddle (Merchant of Record): processes payments, taxes, and customer portal/invoice PDFs.',
      'Resend (Email delivery): delivers transactional sign-in links and licence key emails.',
    ],
  },
  {
    id: 'retention',
    num: '06',
    title: 'Retention & account deletion',
    paragraphs: [
      'Expired sessions, used sign-in tokens, and old rate-limit buckets are purged automatically by background housekeeping jobs.',
      'You can permanently delete your account anytime from your Account page. Deletion immediately clears your email, Google subject ID, display name, and profile avatar while retaining only anonymised financial transaction references required by tax and accounting law.',
    ],
  },
  {
    id: 'rights',
    num: '07',
    title: 'Your rights & contact',
    paragraphs: [
      'Depending on where you live, you have the right to access, correct, export, or delete your personal information, or object to specific processing.',
      'You can inspect your plan, active Macs, and invoices—or delete your account immediately—from your Account page anytime.',
    ],
  },
];

export default function PrivacyPage() {
  return (
    <AppShell>
      <LegalPage
        eyebrow="Legal · Privacy Policy"
        title="Privacy Policy."
        lead="Your local stack stays on your Mac. We store only what is needed to sign you in, issue your licence, and handle Paddle billing."
        updatedAt="December 11, 2026"
        summaryTitle="How Stackroost handles your data"
        summaryPoints={[
          ['Zero telemetry on your stack', 'Code, databases, containers, and SSH configs never leave your Mac.'],
          ['Essential cookies only', 'HTTP-only session cookies for sign-in; no ad trackers or analytics bloat.'],
          ['Instant self-serve deletion', 'Delete your account in one click to wipe personal data anytime.'],
        ]}
        sections={SECTIONS}
        companion={{ href: Routes.Terms, label: 'Terms of Use' }}
      />
    </AppShell>
  );
}

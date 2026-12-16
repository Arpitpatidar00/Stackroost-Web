import type { Metadata } from 'next';
import { AppShell } from '@/components/layout/app-shell';
import { LegalPage, type LegalSection } from '@/components/shared/legal-page';
import { config } from '@/lib/config';
import { Routes } from '@/lib/routes';

export const metadata: Metadata = {
  title: 'Terms of Use — Stackroost',
};

const SECTIONS: LegalSection[] = [
  {
    id: 'acceptance',
    num: '01',
    title: 'Acceptance of these terms',
    paragraphs: [
      `By downloading, activating, or using the Stackroost macOS application or this website (operated by ${config.company}), you agree to these Terms of Use and our Privacy Policy.`,
      'If you are accepting these terms on behalf of a team or company, you confirm you have the authority to bind that organisation.',
    ],
  },
  {
    id: 'accounts',
    num: '02',
    title: 'Your account & sign-in',
    paragraphs: [
      'You can create and access your Stackroost account using Google sign-in or a single-use emailed sign-in link. You are responsible for keeping access to your email inbox, your Google account, and your issued licence key secure.',
      'Please notify us promptly if you suspect unauthorised access. You can revoke active sessions across every browser or rotate your licence key anytime from your Account page.',
    ],
  },
  {
    id: 'licences',
    num: '03',
    title: 'Licence scope & allowed Macs',
    paragraphs: [
      'An active Pro or Max subscription grants you a personal, non-exclusive, non-transferable licence to run Stackroost on macOS for the modules included in your plan.',
    ],
    bullets: [
      'Seat limit: each licence supports up to 3 active Macs simultaneously. You can deactivate an older Mac anytime from your Account page to free a seat.',
      'Offline verification: Stackroost uses signed Ed25519 licence tokens so the macOS app continues working offline after activation.',
      'Restrictions: you may not resell, share publicly, reverse-engineer licence enforcement, or redistribute the paid macOS binaries.',
    ],
  },
  {
    id: 'billing',
    num: '04',
    title: 'Subscriptions, billing & plan changes',
    paragraphs: [
      'All payments, sales taxes/VAT, and receipts are processed by Paddle as Merchant of Record. Paid plans renew automatically at your chosen monthly or yearly interval until cancelled.',
    ],
    bullets: [
      'Upgrades and interval switches take effect immediately and charge only the prorated difference.',
      'Downgrades are scheduled for the end of your current paid period; you keep full access until renewal and can cancel the scheduled change before then.',
      'If a renewal payment fails, a 7-day grace period keeps your licence active while Paddle retries your payment method.',
      'Cancellations stop future renewals while preserving access through the end of the period you already paid for.',
    ],
  },
  {
    id: 'local-control',
    num: '05',
    title: 'Local execution & server responsibility',
    paragraphs: [
      'Stackroost is a native control room that inspects and runs actions against services, ports, Docker containers, local databases, and remote SSH servers that you configure.',
      'Nothing changes until you trigger an action, and you remain solely responsible for verifying commands, maintaining backups, and managing credentials on your Mac and remote hosts.',
    ],
  },
  {
    id: 'termination',
    num: '06',
    title: 'Cancellation & account deletion',
    paragraphs: [
      'You may cancel your subscription or permanently delete your account at any time from your Account page.',
      'Deleting your account immediately cancels any active subscription, revokes your licence key and active sessions, and anonymises your personal details while keeping non-personal billing ledger references required for accounting and tax compliance.',
    ],
  },
  {
    id: 'liability',
    num: '07',
    title: 'Warranties & limitation of liability',
    paragraphs: [
      'Stackroost is provided on an "as is" and "as available" basis without implied warranties of merchantability or fitness for a particular purpose.',
      `To the maximum extent permitted by applicable law, ${config.company} will not be liable for indirect, incidental, or consequential damages (including lost data or downtime), and total aggregate liability for any claim is capped at the amount you paid for Stackroost during the 12 months preceding the claim.`,
    ],
  },
  {
    id: 'changes',
    num: '08',
    title: 'Updates to these terms',
    paragraphs: [
      'We may update these Terms of Use as Stackroost evolves. Material changes will be reflected by an updated revision date at the top of this page, and continued use after an update constitutes acceptance of the revised terms.',
    ],
  },
];

export default function TermsPage() {
  return (
    <AppShell>
      <LegalPage
        eyebrow="Legal · Terms of Use"
        title="Terms of Use."
        lead="Clear, straightforward terms covering your Stackroost licence, Paddle billing, and using the app on your Macs."
        updatedAt="December 11, 2026"
        summaryTitle="What these terms boil down to"
        summaryPoints={[
          ['One licence, up to 3 Macs', 'Use your key across your personal Macs and swap seats anytime in Account.'],
          ['No lock-in billing', 'Cancel anytime, upgrade with proration, or downgrade at period end.'],
          ['Your stack stays yours', 'Commands and server actions run locally under your direct control.'],
        ]}
        sections={SECTIONS}
        companion={{ href: Routes.Privacy, label: 'Privacy Policy' }}
      />
    </AppShell>
  );
}

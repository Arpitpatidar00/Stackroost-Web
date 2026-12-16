import '@fontsource-variable/outfit';
import '@fontsource/geist-mono/400.css';
import '@fontsource/geist-mono/500.css';
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SamePageLinks } from '@/components/layout/same-page-links';
import './globals.css';

export const metadata: Metadata = {
  title: 'Stackroost',
  description:
    'Stackroost: your local services, ports, servers, databases and Mac in one native window.',
  icons: { icon: '/app-icon.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SamePageLinks />
        {children}
      </body>
    </html>
  );
}

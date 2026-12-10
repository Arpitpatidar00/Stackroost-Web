import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '../styles/global.css';
import '../styles/app-pages.css';

export const metadata: Metadata = {
  title: 'Stackroost',
  description:
    'Stackroost: your local services, ports, servers, databases and Mac in one native window.',
  icons: { icon: '/app-icon.svg' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

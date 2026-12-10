import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { AppShell } from '../components/AppShell';
import { StaticPage } from '../components/StaticPage';
import '../content/home.css';

export const metadata: Metadata = {
  title: 'Stackroost — your local stack and servers in one window',
};

const homeHtml = readFileSync(join(process.cwd(), 'src/content/home.html'), 'utf8');

export default function HomePage() {
  return (
    <AppShell home>
      <StaticPage name="home" html={homeHtml} />
    </AppShell>
  );
}

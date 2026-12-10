import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { AppShell } from '../../components/AppShell';
import { StaticPage } from '../../components/StaticPage';
import '../../content/features.css';

export const metadata: Metadata = {
  title: 'Features — Stackroost',
};

const featuresHtml = readFileSync(join(process.cwd(), 'src/content/features.html'), 'utf8');

export default function FeaturesRoute() {
  return (
    <AppShell>
      <StaticPage name="features" html={featuresHtml} />
    </AppShell>
  );
}

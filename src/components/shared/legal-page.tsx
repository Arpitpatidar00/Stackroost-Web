import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Container, Eyebrow, Lead, ModuleChip, SectionHeading } from './page';
import { Routes } from '@/lib/routes';

export interface LegalSection {
  id: string;
  num: string;
  title: string;
  paragraphs: string[];
  bullets?: string[];
}

interface LegalPageProps {
  eyebrow: string;
  title: string;
  lead: string;
  updatedAt: string;
  summaryTitle: string;
  summaryPoints: [string, string][];
  sections: LegalSection[];
  companion: { href: Routes.Terms | Routes.Privacy; label: string };
}

/** Shared editorial layout for legal documents (/terms, /privacy). */
export function LegalPage({
  eyebrow,
  title,
  lead,
  updatedAt,
  summaryTitle,
  summaryPoints,
  sections,
  companion,
}: LegalPageProps) {
  return (
    <div className="pt-9 pb-24">
      <Container className="flex max-w-[980px] flex-col gap-9">
        {/* Hero */}
        <header className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <Eyebrow>{eyebrow}</Eyebrow>
            <Badge variant="muted" className="font-mono">
              Updated {updatedAt}
            </Badge>
          </div>
          <SectionHeading asChild className="text-[length:clamp(38px,5.5vw,60px)]">
            <h1>{title}</h1>
          </SectionHeading>
          <Lead className="max-w-[720px]">{lead}</Lead>
          <div className="mt-1 flex flex-wrap gap-2.5">
            {[
              { href: companion.href, label: `Read ${companion.label} ›` },
              { href: Routes.Pricing, label: 'Pricing & plans' },
              { href: Routes.Account, label: 'Manage account' },
            ].map((l) => (
              <Button
                key={l.href}
                asChild
                variant="line"
                size="pill"
                className="h-[38px] text-[14px]"
              >
                <Link href={l.href}>{l.label}</Link>
              </Button>
            ))}
          </div>
        </header>

        {/* Plain-English summary panel */}
        <section
          aria-label={summaryTitle}
          className="flex flex-col gap-[18px] rounded-card bg-glow px-7 py-[26px] text-ink"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[12px] tracking-[0.12em] text-ink-soft uppercase">
              In plain English
            </span>
            <span className="text-[14px] font-semibold">{summaryTitle}</span>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] gap-3.5">
            {summaryPoints.map(([heading, body]) => (
              <div
                key={heading}
                className="flex flex-col gap-1.5 rounded-[18px] border-[0.5px] border-ink/14 bg-white/52 px-[18px] py-4"
              >
                <strong className="text-[15px] font-semibold text-ink">{heading}</strong>
                <span className="text-[14px] leading-normal text-ink-soft">{body}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section jump chips */}
        <nav aria-label="Table of contents" className="flex flex-wrap gap-2">
          {sections.map((s) => (
            <ModuleChip
              key={s.id}
              href={`#${s.id}`}
              className="h-[34px] pr-3.5 pl-2"
              bubbleClassName="w-6 font-mono text-[11px]"
              icon={s.num}
            >
              {s.title}
            </ModuleChip>
          ))}
        </nav>

        {/* Numbered sections */}
        <div className="flex flex-col gap-[18px]">
          {sections.map((s) => (
            <Card asChild key={s.id} className="scroll-mt-[84px] gap-3.5">
              <section id={s.id}>
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="font-mono text-[13px] font-medium text-ember-light">
                    {s.num}
                  </span>
                  <h2 className="m-0 text-[22px] font-semibold tracking-[-0.02em]">{s.title}</h2>
                </div>
                {s.paragraphs.map((p, i) => (
                  <p key={i} className="m-0 text-[15.5px] leading-[1.7] text-[#d6d1ca]">
                    {p}
                  </p>
                ))}
                {s.bullets && s.bullets.length > 0 && (
                  <ul className="mt-0.5 mb-0 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.65] text-muted-foreground">
                    {s.bullets.map((b, i) => (
                      <li key={i}>{b}</li>
                    ))}
                  </ul>
                )}
              </section>
            </Card>
          ))}
        </div>
      </Container>
    </div>
  );
}

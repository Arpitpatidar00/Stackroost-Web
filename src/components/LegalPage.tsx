import Link from 'next/link';
import { GLOW } from './Glow';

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
  companion: { href: '/terms' | '/privacy'; label: string };
}

/** Shared editorial layout for legal documents (/terms, /privacy) matching Stackroost's UI. */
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
    <div className="app-page" style={{ padding: '36px 0 96px' }}>
      <div className="wrap" style={{ maxWidth: 980, display: 'flex', flexDirection: 'column', gap: 36 }}>
        {/* Hero */}
        <header style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <p className="eb">{eyebrow}</p>
            <span className="badge badge-muted mono">Updated {updatedAt}</span>
          </div>
          <h1 className="h2" style={{ fontSize: 'clamp(38px, 5.5vw, 60px)' }}>
            {title}
          </h1>
          <p className="lead" style={{ maxWidth: 720 }}>
            {lead}
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 4 }}>
            <Link href={companion.href} className="pill p-line" style={{ height: 38, fontSize: 14 }}>
              Read {companion.label} ›
            </Link>
            <Link href="/pricing" className="pill p-line" style={{ height: 38, fontSize: 14 }}>
              Pricing &amp; plans
            </Link>
            <Link href="/account" className="pill p-line" style={{ height: 38, fontSize: 14 }}>
              Manage account
            </Link>
          </div>
        </header>

        {/* Plain-English summary panel */}
        <section
          aria-label={summaryTitle}
          style={{
            ...GLOW,
            borderRadius: 28,
            padding: '26px 28px',
            color: '#141215',
            display: 'flex',
            flexDirection: 'column',
            gap: 18,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
            <span className="mono" style={{ fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#3B3740' }}>
              In plain English
            </span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{summaryTitle}</span>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
              gap: 14,
            }}
          >
            {summaryPoints.map(([heading, body]) => (
              <div
                key={heading}
                style={{
                  background: 'rgba(255, 255, 255, 0.52)',
                  border: '0.5px solid rgba(20, 18, 21, 0.14)',
                  borderRadius: 18,
                  padding: '16px 18px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <strong style={{ fontSize: 15, fontWeight: 600, color: '#141215' }}>
                  {heading}
                </strong>
                <span style={{ fontSize: 14, lineHeight: 1.5, color: '#3B3740' }}>{body}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Section jump pills */}
        <nav aria-label="Table of contents" style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="mchip"
              style={{ height: 34, padding: '0 14px 0 8px' }}
            >
              <i className="mono" style={{ width: 24, fontSize: 11 }}>
                {s.num}
              </i>
              {s.title}
            </a>
          ))}
        </nav>

        {/* Numbered sections */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {sections.map((s) => (
            <section
              key={s.id}
              id={s.id}
              className="glass card"
              style={{ scrollMarginTop: 84, gap: 14 }}
            >
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap' }}>
                <span className="mono" style={{ fontSize: 13, fontWeight: 500, color: '#FF8A47' }}>
                  {s.num}
                </span>
                <h2 style={{ margin: 0, fontSize: 22, fontWeight: 600, letterSpacing: '-0.02em' }}>
                  {s.title}
                </h2>
              </div>
              {s.paragraphs.map((p, i) => (
                <p
                  key={i}
                  style={{
                    margin: 0,
                    fontSize: 15.5,
                    lineHeight: 1.7,
                    color: '#D6D1CA',
                  }}
                >
                  {p}
                </p>
              ))}
              {s.bullets && s.bullets.length > 0 && (
                <ul
                  style={{
                    margin: '2px 0 0',
                    paddingLeft: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                    fontSize: 15,
                    lineHeight: 1.65,
                    color: '#A8A3A0',
                  }}
                >
                  {s.bullets.map((b, i) => (
                    <li key={i}>{b}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

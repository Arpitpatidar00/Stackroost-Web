import Link from 'next/link';
import { Routes } from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';
import { versionLine } from '@/components/shared/closing-cta';

export function FeaturesClosingCta() {
  return (
    <section className="mx-auto my-0 max-w-[1200px] px-6 pt-0 pb-24">
      <div className="relative flex flex-col items-center gap-5.5 overflow-hidden rounded-[36px] bg-glow px-[clamp(24px,5vw,72px)] py-[clamp(40px,7vw,96px)] text-center">
        <img
          src="/app-icon.svg"
          alt="Stackroost app icon"
          className="h-28 w-28 [filter:drop-shadow(0_20px_30px_rgba(0,0,0,0.35))]"
        />
        <h2 className="m-0 max-w-[760px] text-[length:clamp(36px,5.5vw,68px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink">
          One window for everything you run.
        </h2>
        <p className="m-0 max-w-[560px] text-[19px] leading-[1.5] text-ink-soft">
          Download Stackroost, paste your licence key, and pick the modules you need.
        </p>
        <div className="mt-1.5 flex flex-wrap justify-center gap-3">
          <DownloadLink
            className="inline-flex h-13 items-center gap-2.5 rounded-full bg-ink px-7 py-0 text-[16px] font-medium text-foreground"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" y1="15" x2="12" y2="3" />
            </svg>
            Download for macOS
          </DownloadLink>
          <Link
            href={Routes.Pricing}
            className="inline-flex h-13 items-center rounded-full border-[0.5px] border-ink/15 bg-white/55 px-7 py-0 text-[16px] font-medium text-ink"
          >
            See plans
          </Link>
        </div>
        <span className="font-mono text-[12px] text-ink-soft">{versionLine('macOS 11 or later')}</span>
      </div>
    </section>
  );
}

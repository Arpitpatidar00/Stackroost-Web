import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { config } from '@/lib/config';
import { ICONS, Icon } from './icon';
import { Routes } from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';

export const versionLine = (suffix: string) =>
  config.appVersion ? `v${config.appVersion} · ${suffix}` : suffix;

/** Closing call to action on the warm glow panel. */
export function ClosingCta() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-24">
      <div className="relative flex flex-col items-center gap-[22px] overflow-hidden rounded-[36px] bg-glow px-[clamp(24px,5vw,72px)] py-[clamp(40px,7vw,96px)] text-center">
        <img
          src="/app-icon.svg"
          alt="Stackroost app icon"
          className="size-28 drop-shadow-[0_20px_30px_rgba(0,0,0,0.35)]"
        />
        <h2 className="m-0 max-w-[760px] text-[length:clamp(36px,5.5vw,68px)] leading-[1.02] font-semibold tracking-[-0.035em] text-ink">
          One window for everything you run.
        </h2>
        <p className="m-0 max-w-[560px] text-[19px] leading-normal text-ink-soft">
          Download Stackroost, paste your licence key, and pick the modules you need.
        </p>
        <div className="mt-1.5 flex flex-wrap justify-center gap-3">
          <Button asChild variant="ink" size="xl">
            <DownloadLink>
              <Icon svg={ICONS.download} />
              Download for macOS
            </DownloadLink>
          </Button>
          <Button asChild variant="frost" size="xl">
            <Link href={Routes.Pricing}>See plans</Link>
          </Button>
        </div>
        <span className="font-mono text-[12px] text-ink-soft">
          {versionLine('macOS 11 or later')}
        </span>
      </div>
    </section>
  );
}

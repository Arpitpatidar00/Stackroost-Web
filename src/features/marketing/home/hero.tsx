import { macsLine } from './copy';
import { HomeSection, sectionHref } from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';
import { InstallCommand } from '@/components/shared/install-command';

export function HomeHero() {
  return (
    <section className="mx-auto my-0 flex max-w-[1200px] flex-col items-center gap-5 px-6 pt-8 pb-11 text-center">
      <p className="m-0 text-[20px] font-medium text-foreground">Stackroost for macOS</p>
      <h1 className="m-0 max-w-[960px] text-[length:clamp(44px,7vw,88px)] leading-[1.02] font-semibold tracking-[-0.035em]">
        Your whole dev setup.
        <br />
        One quiet window.
      </h1>
      <p className="m-0 max-w-[680px] text-[length:clamp(17px,2vw,21px)] leading-[1.5] text-muted-foreground">
        Local services, ports, containers, databases and your SSH servers, plus machine health and
        cleanup, in one menu-bar app. Nothing changes until you click.
      </p>
      <div
        id={HomeSection.Download}
        className="mt-2 flex scroll-mt-[96px] flex-wrap items-center justify-center gap-4"
      >
        <DownloadLink className="inline-flex h-13 items-center gap-2.5 rounded-full bg-foreground px-7 py-0 text-[17px] font-medium text-ink">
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
          </svg>{' '}
          Download for macOS
        </DownloadLink>
        <a href={sectionHref(HomeSection.Features)} className="text-[17px]">
          See how it works ›
        </a>
      </div>
      <div className="flex max-w-full flex-col items-center gap-2">
        <p className="m-0 text-[14px] text-muted-foreground">Or install from Terminal:</p>
        <InstallCommand />
      </div>
      <p className="m-0 font-mono text-[12px] text-muted-foreground">
        macOS 11 or later · {macsLine}
      </p>
    </section>
  );
}

import Link from 'next/link';
import { config } from '@/lib/config';
import { supportLine } from './copy';
import { DocsSection, HomeSection, Routes, routeTo } from '@/lib/routes';
import { DownloadLink } from '@/components/shared/download-link';
import { versionLine } from '@/components/shared/closing-cta';

export function HomeResources() {
  return (
    <section id={HomeSection.Resources} className="mx-auto my-0 max-w-[1200px] scroll-mt-[96px] px-6 pt-0 pb-24">
      <div className="mb-9 flex flex-wrap items-end gap-5">
        <div className="flex flex-[1_1_420px] flex-col gap-3.5">
          <p className="m-0 text-[17px] font-medium text-ember-light">Resources</p>
          <h2 className="m-0 text-[length:clamp(36px,5vw,60px)] leading-[1.05] font-semibold tracking-[-0.03em]">
            Up and running in minutes.
          </h2>
        </div>
        <Link href={Routes.Docs} className="text-[17px]">
          Read the docs ›
        </Link>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-4">
        <div className="col-[1_/_-1] flex flex-col gap-5.5 rounded-[28px] bg-foreground px-8 py-7 text-[#0C0C0E]">
          <div className="flex flex-col gap-2">
            <span className="text-[15px] font-medium text-[#9C3D08]">Get started</span>
            <span className="text-[30px] leading-[1.12] font-semibold tracking-[-0.02em]">
              Install and set up
            </span>
          </div>
          <ol className="m-0 grid list-none grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-x-7 gap-y-2 p-0">
            <li className="flex gap-3.5 px-0 py-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0C0C0E] font-mono text-[12px] text-white">
                1
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-[16px] font-medium">Download and open</span>
                <span className="text-[14px] text-[#5A5860]">
                  Drag Stackroost to Applications. It lives in your menu bar.
                </span>
              </div>
            </li>
            <li className="flex gap-3.5 px-0 py-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#0C0C0E] font-mono text-[12px] text-white">
                2
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-[16px] font-medium">Paste your licence key</span>
                <span className="text-[14px] text-[#5A5860]">
                  From your email, in Settings › License.
                </span>
              </div>
            </li>
            <li className="flex gap-3.5 px-0 py-1.5">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#E2600F] font-mono text-[12px] text-[#1A0F08]">
                3
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-[16px] font-medium">Pick your modules</span>
                <span className="text-[14px] text-[#5A5860]">
                  Turn on what you use. Change it any time.
                </span>
              </div>
            </li>
          </ol>
          <div className="mt-auto flex flex-wrap items-center gap-2.5">
            <DownloadLink
              className="inline-flex h-11 items-center rounded-full bg-[#0C0C0E] px-5 py-0 text-[15px] font-medium text-white"
            >
              Download for macOS
            </DownloadLink>
            <span className="font-mono text-[12px] text-[#5A5860]">{versionLine('macOS 11+')}</span>
          </div>
        </div>
        <Link
          href={routeTo(Routes.Docs, DocsSection.Servers)}
          className="flex min-h-[150px] flex-col gap-2.5 rounded-[28px] p-6.5 text-foreground glass"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/6 text-ember-light">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <rect x="2" y="2" width="20" height="8" rx="2" />
              <rect x="2" y="14" width="20" height="8" rx="2" />
              <line x1="6" y1="6" x2="6.01" y2="6" />
              <line x1="6" y1="18" x2="6.01" y2="18" />
            </svg>
          </span>
          <span className="mt-1.5 text-[20px] font-semibold">Connect your first server</span>
          <span className="text-[14px] leading-[1.5] text-muted-foreground">
            Import hosts from your SSH config and set prod.
          </span>
          <span className="mt-auto text-[14px] text-ember-light">Read the guide ›</span>
        </Link>
        <Link
          href={routeTo(Routes.Docs, DocsSection.Databases)}
          className="flex min-h-[150px] flex-col gap-2.5 rounded-[28px] p-6.5 text-foreground glass"
        >
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/6 text-ember-light">
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <ellipse cx="12" cy="5" rx="9" ry="3" />
              <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
              <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
            </svg>
          </span>
          <span className="mt-1.5 text-[20px] font-semibold">Add a database</span>
          <span className="text-[14px] leading-[1.5] text-muted-foreground">
            Direct or through an SSH tunnel, read-only by default.
          </span>
          <span className="mt-auto text-[14px] text-ember-light">Read the guide ›</span>
        </Link>
        <Link
          href={routeTo(Routes.Docs, DocsSection.Shortcuts)}
          className="flex min-h-[150px] flex-col gap-2.5 rounded-[28px] p-6.5 text-foreground glass"
        >
          <span className="flex gap-1.5">
            <span className="rounded-[10px] bg-white/8 px-2.5 py-1.5 font-mono text-[13px]">
              ⌘K
            </span>
            <span className="rounded-[10px] bg-white/8 px-2.5 py-1.5 font-mono text-[13px]">
              ⌘1
            </span>
            <span className="rounded-[10px] bg-white/8 px-2.5 py-1.5 font-mono text-[13px]">
              ⌘,
            </span>
          </span>
          <span className="mt-1.5 text-[20px] font-semibold">Keyboard shortcuts</span>
          <span className="text-[14px] leading-[1.5] text-muted-foreground">
            Jump anywhere without touching the mouse.
          </span>
          <span className="mt-auto text-[14px] text-ember-light">See all ›</span>
        </Link>
        {config.supportEmail && (
          <a
            href={`mailto:${config.supportEmail}`}
            className="flex min-h-[150px] flex-col gap-2.5 rounded-[28px] p-6.5 text-foreground glass"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/6 text-ember-light">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" />
                <circle cx="12" cy="12" r="4" />
                <path d="m4.93 4.93 4.24 4.24" />
                <path d="m14.83 14.83 4.24 4.24" />
                <path d="m14.83 9.17 4.24-4.24" />
                <path d="m4.93 19.07 4.24-4.24" />
              </svg>
            </span>
            <span className="mt-1.5 text-[20px] font-semibold">Get support</span>
            <span className="text-[14px] leading-[1.5] text-muted-foreground">
              Ask a question or report a bug. {supportLine}
            </span>
            <span className="mt-auto text-[14px] text-ember-light">Contact support ›</span>
          </a>
        )}
      </div>
    </section>
  );
}

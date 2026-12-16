import { FeatureSection } from '@/lib/routes';

export function FeaturesMac() {
  return (
    <section
      id={FeatureSection.MacGroup}
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pb-[88px]"
    >
      <div className="mb-7 flex flex-wrap items-start gap-x-7 gap-y-4 border-t border-white/8 pt-7">
        <span className="w-10 pt-3 font-mono text-[14px] text-ember-light">03</span>
        <div className="flex flex-[1_1_420px] flex-col gap-2.5">
          <h2 className="m-0 text-[length:clamp(34px,4.5vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]">
            Your Mac
          </h2>
          <p className="m-0 max-w-[620px] text-[18px] leading-[1.5] text-muted-foreground">
            Honest health checks and careful cleanup. Every finding says whether it is about speed
            or storage.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-4">
        <article
          id={FeatureSection.Doctor}
          className="col-span-3 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 rounded-card border-none bg-ember p-[22px] text-[#1a0f08] lte-900:col-span-6!"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-[rgba(26,15,8,0.12)] text-[#1a0f08]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
                <path d="M9 12h6" />
                <path d="M12 9v6" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-[#1a0f08]">Doctor</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            A health check that tells the truth.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-[#3a1b08]">
            Read-only checks across System, Claude, VS Code, Browser, Disk and Startup.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-[rgba(26,15,8,0.08)] px-2.5 py-2">
                <span className="rounded-full bg-[rgba(26,15,8,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#1A0F08]">
                  Speed
                </span>
                <span className="text-[12px]">Memory pressure is Warning; 2.9 GB in swap</span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-[rgba(26,15,8,0.08)] px-2.5 py-2">
                <span className="rounded-full bg-[rgba(26,15,8,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#1A0F08]">
                  Storage
                </span>
                <span className="text-[12px]">VS Code caches for 23 deleted folders · 1.4 GB</span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-[rgba(26,15,8,0.08)] px-2.5 py-2">
                <span className="rounded-full bg-[rgba(26,15,8,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#1A0F08]">
                  Info
                </span>
                <span className="text-[12px]">pnpm 8 installed; projects use pnpm 9</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-transparent bg-[rgba(26,15,8,0.1)] px-[9px] py-1 text-[11px] text-[#3a1b08]">
              Quick and deep scans
            </span>
            <span className="rounded-full border-[0.5px] border-transparent bg-[rgba(26,15,8,0.1)] px-[9px] py-1 text-[11px] text-[#3a1b08]">
              Toolchain check
            </span>
            <span className="rounded-full border-[0.5px] border-transparent bg-[rgba(26,15,8,0.1)] px-[9px] py-1 text-[11px] text-[#3a1b08]">
              Fixes only on click
            </span>
            <span className="rounded-full border-[0.5px] border-transparent bg-[rgba(26,15,8,0.1)] px-[9px] py-1 text-[11px] text-[#3a1b08]">
              VS Code VACUUM
            </span>
            <span className="rounded-full border-[0.5px] border-transparent bg-[rgba(26,15,8,0.1)] px-[9px] py-1 text-[11px] text-[#3a1b08]">
              History and export
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Storage}
          className="col-span-3 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 rounded-card p-[22px] glass lte-900:col-span-6!"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-ember/14 text-ember-light">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="22" y1="12" x2="2" y2="12" />
                <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                <line x1="6" y1="16" x2="6.01" y2="16" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Mac Clean · Storage</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            See where the disk went. Clean only what's safe.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            A storage map and a cleanup plan of caches tools rebuild on their own.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-2">
              <div className="flex justify-between">
                <span className="font-mono text-[11px] text-foreground">Macintosh HD</span>
                <span className="font-mono text-[11px] text-destructive">
                  10.6 GB free · 95% used
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-white/7">
                <div className="h-2 w-[95%] bg-destructive" />
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="size-3.5 shrink-0 rounded-full bg-ember" />
                <span className="text-[12px] font-medium">npm cache</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-muted-foreground">1.1 GB</span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="size-3.5 shrink-0 rounded-full bg-ember" />
                <span className="text-[12px] font-medium">Homebrew old versions</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-muted-foreground">807 MB</span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="size-3.5 shrink-0 rounded-full border-[1.5px] border-white/30 bg-transparent" />
                <span className="text-[12px] font-medium">Chrome cache</span>
                <span className="ml-auto" />
                <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                  Skipped: open
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Skips open apps
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              One confirm, measured result
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Large files and duplicates
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Deep scan as admin, read-only
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Scheduled cleanup
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Never .git, .ssh, .env
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Memory}
          className="col-span-2 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 rounded-card p-[22px] glass lte-900:col-span-6!"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-ember/14 text-ember-light">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <line x1="22" y1="12" x2="2" y2="12" />
                <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                <line x1="6" y1="16" x2="6.01" y2="16" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">
              Mac Clean · Memory and Energy
            </span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Why your Mac feels slow.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Pressure, swap and the processes that keep waking the CPU.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-2">
              <span className="text-[12px]">
                <b className="text-[#F7C64B]">Warning.</b>{' '}
                <span className="text-muted-foreground">6.6 of 8 GB used</span>
              </span>
              <div className="flex h-[10px] overflow-hidden rounded-full">
                <span className="w-[21%] bg-ember" />
                <span className="w-[32%] bg-[#C7642A]" />
                <span className="w-[29%] bg-foreground" />
                <span className="w-[18%] bg-white/12" />
              </div>
              <span className="font-mono text-[11px] text-muted-foreground">
                App · Wired · Compressed · Free
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Swapping now vs leftover
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Top apps
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Restart hint
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Idle wakeups per process
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Network}
          className="col-span-2 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 rounded-card p-[22px] glass lte-900:col-span-6!"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-ember/14 text-ember-light">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                <line x1="12" y1="20" x2="12.01" y2="20" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Network & Chaos</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Watch the traffic, then break it on purpose.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Per-app bandwidth, DNS flush, /etc/hosts and a local chaos proxy.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                  Running
                </span>
                <span className="font-mono text-[11px] text-foreground">:9090 → :8080</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-muted-foreground">
                  +150 ms · 10% drop
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="text-[12px] font-medium">Refuse every connection</span>
                <span className="ml-auto" />
                <span className="relative h-5 w-[34px] rounded-full bg-ember">
                  <span className="absolute top-0.5 right-0.5 h-4 w-4 rounded-full bg-[#1A0F08]" />
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Bandwidth per app
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Flush DNS
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Atomic /etc/hosts edits
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Latency and drop rate
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Devices}
          className="col-span-2 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 rounded-card p-[22px] glass lte-900:col-span-6!"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex size-[30px] shrink-0 items-center justify-center rounded-[9px] bg-ember/14 text-ember-light">
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="5" y="2" width="14" height="20" rx="2" />
                <path d="M12 18h.01" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Simulators & AVDs</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            iOS and Android devices, together.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Boot, shut down and clean build caches.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                  Booted
                </span>
                <span className="text-[12px] font-medium">iPhone 16 Pro</span>
                <span className="ml-auto" />
                <span className="rounded-full border border-white/16 px-3 py-1 text-[12px] whitespace-nowrap">
                  Shut down
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
                  Stopped
                </span>
                <span className="text-[12px] font-medium">Pixel_8_API_35</span>
                <span className="ml-auto" />
                <span className="rounded-full bg-foreground px-3 py-1 text-[12px] font-medium whitespace-nowrap text-ink">
                  Launch
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              simctl and emulator
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Boot and shut down
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Build cache cleaner
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}

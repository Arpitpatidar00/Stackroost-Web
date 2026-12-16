import { FeatureSection } from '@/lib/routes';

export function FeaturesMenuBar() {
  return (
    <section
      id={FeatureSection.MenuBar}
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pb-[88px]"
    >
      <div className="mb-7 flex flex-wrap items-start gap-x-7 gap-y-4 border-t border-white/8 pt-7">
        <span className="w-10 pt-3 font-mono text-[14px] text-ember-light">05</span>
        <div className="flex flex-[1_1_420px] flex-col gap-2.5">
          <h2 className="m-0 text-[length:clamp(34px,4.5vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]">
            Lives in your menu bar
          </h2>
          <p className="m-0 max-w-[620px] text-[18px] leading-[1.5] text-muted-foreground">
            Stackroost stays out of the way until you need it.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-4">
        <article className="col-span-3 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 overflow-hidden rounded-card bg-glow p-0 lte-900:col-span-6!">
          <div className="flex h-[30px] items-center justify-end gap-3.5 bg-white/30 px-3.5 py-0 text-[12px] text-[#1C1B1D]">
            <span className="font-mono font-semibold text-[#B3203A]">[PROD]</span>
            <span className="flex items-center gap-[5px] rounded-[6px] bg-[rgba(28,27,29,0.85)] px-[7px] py-px text-foreground">
              <img src="/mark.svg" alt="" className="h-[13px] w-[13px] max-w-none" />
              <span className="font-mono">3/6</span>
            </span>
            <span>9:41 PM</span>
          </div>
          <div className="mt-1.5 mr-3.5 mb-5.5 ml-auto flex w-[min(260px,85%)] flex-col rounded-[12px] border-[0.5px] border-white/20 bg-[rgba(30,28,32,0.95)] p-1.5 text-[13px] [box-shadow:0_20px_50px_rgba(0,0,0,0.4)]">
            <span className="px-[9px] py-[5px] text-[11px] text-muted-foreground">
              Active Services
            </span>
            <span className="flex justify-between px-[9px] py-1.5">
              PostgreSQL <span className="text-success">●</span>
            </span>
            <span className="flex justify-between rounded-[7px] bg-[#2F6FE0] px-[9px] py-1.5">
              Redis <span>●</span>
            </span>
            <span className="flex justify-between px-[9px] py-1.5">
              MySQL <span className="text-muted-foreground">○</span>
            </span>
            <span className="mx-0 my-1 h-[1px] bg-white/10" />
            <span className="px-[9px] py-1.5">Open Dashboard</span>
            <span className="flex justify-between px-[9px] py-1.5">
              Quit <span className="font-mono text-muted-foreground">⌘Q</span>
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Shortcuts}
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
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <path d="m7 11 2-2-2-2" />
                <path d="M11 13h4" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Keyboard and settings</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Fast to reach, easy to shape.
          </h3>
          <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5 text-[14px]">
            <span className="rounded-[8px] border-[0.5px] border-white/14 bg-white/8 px-[9px] py-1 font-mono text-[12px]">
              ⌘K
            </span>
            <span>Search or jump to anything</span>
            <span className="rounded-[8px] border-[0.5px] border-white/14 bg-white/8 px-[9px] py-1 font-mono text-[12px]">
              ⌘1 … ⌘N
            </span>
            <span>Switch tabs in sidebar order</span>
            <span className="rounded-[8px] border-[0.5px] border-white/14 bg-white/8 px-[9px] py-1 font-mono text-[12px]">
              ⌘F
            </span>
            <span>Search the current tab</span>
            <span className="rounded-[8px] border-[0.5px] border-white/14 bg-white/8 px-[9px] py-1 font-mono text-[12px]">
              ⌘,
            </span>
            <span>Open Settings</span>
            <span className="rounded-[8px] border-[0.5px] border-white/14 bg-white/8 px-[9px] py-1 font-mono text-[12px]">
              ⌘Q
            </span>
            <span>Quit, closing terminals and SSH</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Pick modules on first launch
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Light, dark or system
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Licence checked offline
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Background notifications
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              One copy only
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}

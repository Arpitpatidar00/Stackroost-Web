export function HomeKeyboard() {
  return (
    <section className="mx-auto my-0 max-w-[1200px] px-6 pt-0 pb-24">
      <div className="flex flex-wrap items-center gap-14">
        <div className="flex min-w-0 flex-[1_1_380px] flex-col gap-5.5">
          <p className="m-0 text-[17px] font-medium text-ember-light">Keyboard first</p>
          <h2 className="m-0 text-[length:clamp(36px,5vw,64px)] leading-[1.04] font-semibold tracking-[-0.035em]">
            Everything is one ⌘K away.
          </h2>
          <p className="m-0 text-[19px] leading-[1.55] text-muted-foreground">
            Jump to a module, a host, a table or a container from anywhere. ⌘1 to ⌘9 switch tabs, ⌘F
            searches the one you're in.
          </p>
          <div aria-hidden="true" className="mt-3 flex gap-3.5">
            <span className="flex h-18 w-18 items-center justify-center rounded-[16px] border-[0.5px] border-white/18 text-[34px] font-medium text-foreground [box-shadow:inset_0_1px_0_rgba(255,255,255,0.12),0_6px_0_#0B0A0C,0_16px_30px_rgba(0,0,0,0.45)] [background:linear-gradient(180deg,#2A272C,#1A181C)]">
              ⌘
            </span>
            <span className="flex h-18 w-18 items-center justify-center rounded-[16px] border-[0.5px] border-white/18 text-[34px] font-medium text-foreground [box-shadow:inset_0_1px_0_rgba(255,255,255,0.12),0_6px_0_#0B0A0C,0_16px_30px_rgba(0,0,0,0.45)] [background:linear-gradient(180deg,#2A272C,#1A181C)]">
              K
            </span>
          </div>
        </div>
        <div className="min-w-0 flex-[1_1_520px]">
          <div className="relative overflow-hidden rounded-[32px] bg-glow p-[clamp(20px,4vw,56px)] [box-shadow:0_40px_100px_rgba(0,0,0,0.45)]">
            <div className="overflow-hidden rounded-[14px] border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.92)] [background-image:radial-gradient(500px_300px_at_90%_0%,rgba(255,122,47,0.12),transparent_70%)] [box-shadow:0_0_0_0.5px_rgba(0,0,0,0.6),0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[40px] backdrop-saturate-[150%]">
              <div className="relative flex h-[38px] items-center gap-2 border-b border-b-white/6 px-3.5 py-0">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
                <span className="absolute left-1/2 [transform:translateX(-50%)] text-[13px] font-semibold whitespace-nowrap text-foreground/70 lte-760:hidden">
                  Search or jump to…
                </span>
              </div>
              <div>
                <div className="flex items-center gap-3 border-b border-b-white/8 px-5 py-4 text-[18px]">
                  <span className="flex text-muted-foreground">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.75"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <circle cx="11" cy="11" r="8" />
                      <path d="m21 21-4.3-4.3" />
                    </svg>
                  </span>
                  <span>orde</span>
                  <span className="h-[22px] w-[2px] bg-ember" />
                  <span className="ml-auto font-mono text-[11px] text-muted-foreground">esc</span>
                </div>
                <div className="flex flex-col gap-0.5 p-2 text-[15px]">
                  <span className="px-3 py-1.5 text-[11px] text-muted-foreground">Tables</span>
                  <div className="flex items-center gap-3 rounded-[12px] bg-ember/16 px-3 py-[11px]">
                    <span className="flex text-ember-light">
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
                        <ellipse cx="12" cy="5" rx="9" ry="3" />
                        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                        <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
                      </svg>
                    </span>
                    <span>orders</span>
                    <span className="font-mono text-[11px] text-muted-foreground">app-dev</span>
                    <span className="ml-auto font-mono text-[11px] text-ember-light">↵ open</span>
                  </div>
                  <div className="flex items-center gap-3 px-3 py-[11px]">
                    <span className="flex text-muted-foreground">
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
                        <ellipse cx="12" cy="5" rx="9" ry="3" />
                        <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                        <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
                      </svg>
                    </span>
                    <span>order_items</span>
                    <span className="font-mono text-[11px] text-muted-foreground">app-dev</span>
                  </div>
                  <span className="px-3 py-1.5 text-[11px] text-muted-foreground">Containers</span>
                  <div className="flex items-center gap-3 px-3 py-[11px]">
                    <span className="flex text-muted-foreground">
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
                        <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                        <path d="m3 8 9 5 9-5" />
                        <path d="M12 13v8" />
                      </svg>
                    </span>
                    <span>orders-worker</span>
                    <span className="font-mono text-[11px] text-muted-foreground">shop-api</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

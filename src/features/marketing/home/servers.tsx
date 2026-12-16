import Link from 'next/link';
import { FeatureSection, HomeSection, Routes, routeTo } from '@/lib/routes';

export function HomeServers() {
  return (
    <section id={HomeSection.Servers} className="mx-auto my-0 max-w-[1200px] scroll-mt-[96px] px-6 pt-0 pb-24">
      <div className="mb-9 flex flex-wrap items-end gap-x-16 gap-y-6">
        <div className="flex flex-[1_1_460px] flex-col gap-4">
          <p className="m-0 text-[17px] font-medium text-ember-light">Servers</p>
          <h2 className="m-0 text-[length:clamp(36px,5vw,64px)] leading-[1.04] font-semibold tracking-[-0.035em]">
            Prod is never subtle.
          </h2>
        </div>
        <p className="m-0 flex-[1_1_380px] text-[19px] leading-[1.55] text-muted-foreground">
          Your hosts from <span className="font-mono text-foreground">~/.ssh/config</span>, grouped
          by project, prod last and in red. Stackroost connects with your own keys, only when you
          click, and closes idle prod connections when your screen locks.
        </p>
      </div>
      <div className="relative">
        <div className="relative overflow-hidden rounded-[32px] bg-glow px-[clamp(20px,4vw,48px)] pt-[clamp(20px,4vw,48px)] pb-[clamp(80px,11vw,120px)] [box-shadow:0_40px_100px_rgba(0,0,0,0.45)]">
          <div className="overflow-hidden rounded-[14px] border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.92)] [background-image:radial-gradient(500px_300px_at_90%_0%,rgba(255,122,47,0.12),transparent_70%)] [box-shadow:0_0_0_0.5px_rgba(0,0,0,0.6),0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[40px] backdrop-saturate-[150%]">
            <div className="relative flex h-[38px] items-center gap-2 border-b border-b-white/6 px-3.5 py-0">
              <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
              <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
              <span className="h-3 w-3 rounded-full bg-[#28C840]" />
              <span className="absolute left-1/2 [transform:translateX(-50%)] text-[13px] font-semibold whitespace-nowrap text-foreground/70 lte-760:hidden">
                Stackroost — Servers
              </span>
            </div>
            <div className="flex min-h-[330px] flex-wrap">
              <div className="flex flex-[0_0_240px] flex-col gap-1 border-r border-r-white/6 bg-[rgba(10,9,11,0.35)] px-2.5 py-3.5 lte-760:hidden">
                <span className="px-3 pt-1 pb-1.5 text-[11px] font-medium text-muted-foreground">
                  shop · staging
                </span>
                <div className="flex items-center gap-3 rounded-[14px] px-3 py-[11px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/6 text-muted-foreground">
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
                      <rect x="2" y="2" width="20" height="8" rx="2" />
                      <rect x="2" y="14" width="20" height="8" rx="2" />
                      <line x1="6" y1="6" x2="6.01" y2="6" />
                      <line x1="6" y1="18" x2="6.01" y2="18" />
                    </svg>
                  </span>
                  <div className="flex min-w-0 flex-col gap-px">
                    <span className="text-[14px] font-medium">api-staging</span>
                    <span className="overflow-hidden font-mono text-[11px] text-ellipsis whitespace-nowrap text-muted-foreground">
                      ubuntu@10.0.4.12 · Healthy
                    </span>
                  </div>
                  <span className="ml-auto">
                    <span className="rounded-full bg-[rgba(124,196,255,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#7CC4FF]">
                      Staging
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-[14px] px-3 py-[11px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/6 text-muted-foreground">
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
                      <rect x="2" y="2" width="20" height="8" rx="2" />
                      <rect x="2" y="14" width="20" height="8" rx="2" />
                      <line x1="6" y1="6" x2="6.01" y2="6" />
                      <line x1="6" y1="18" x2="6.01" y2="18" />
                    </svg>
                  </span>
                  <div className="flex min-w-0 flex-col gap-px">
                    <span className="text-[14px] font-medium">web-staging</span>
                    <span className="overflow-hidden font-mono text-[11px] text-ellipsis whitespace-nowrap text-muted-foreground">
                      Not connected
                    </span>
                  </div>
                  <span className="ml-auto">
                    <span className="rounded-full bg-[rgba(124,196,255,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#7CC4FF]">
                      Staging
                    </span>
                  </span>
                </div>
                <span className="px-3 pt-3 pb-1.5 text-[11px] font-medium text-muted-foreground">
                  shop · prod
                </span>
                <div className="flex items-center gap-3 rounded-[14px] bg-white/10 px-3 py-[11px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/14 text-destructive">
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
                      <rect x="2" y="2" width="20" height="8" rx="2" />
                      <rect x="2" y="14" width="20" height="8" rx="2" />
                      <line x1="6" y1="6" x2="6.01" y2="6" />
                      <line x1="6" y1="18" x2="6.01" y2="18" />
                    </svg>
                  </span>
                  <div className="flex min-w-0 flex-col gap-px">
                    <span className="text-[14px] font-medium">api-prod</span>
                    <span className="overflow-hidden font-mono text-[11px] text-ellipsis whitespace-nowrap text-muted-foreground">
                      Healthy · 2 containers
                    </span>
                  </div>
                  <span className="ml-auto">
                    <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                      PROD
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-3 rounded-[14px] px-3 py-[11px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-destructive/14 text-destructive">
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
                      <rect x="2" y="2" width="20" height="8" rx="2" />
                      <rect x="2" y="14" width="20" height="8" rx="2" />
                      <line x1="6" y1="6" x2="6.01" y2="6" />
                      <line x1="6" y1="18" x2="6.01" y2="18" />
                    </svg>
                  </span>
                  <div className="flex min-w-0 flex-col gap-px">
                    <span className="text-[14px] font-medium">worker-prod</span>
                    <span className="overflow-hidden font-mono text-[11px] text-ellipsis whitespace-nowrap text-muted-foreground">
                      Not connected
                    </span>
                  </div>
                  <span className="ml-auto">
                    <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                      PROD
                    </span>
                  </span>
                </div>
              </div>
              <div className="flex min-w-0 flex-[1_1_360px] flex-col gap-3.5 px-5 py-4.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[24px] font-semibold tracking-[-0.02em]">api-prod</span>
                  <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                    PROD
                  </span>
                  <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                    Healthy
                  </span>
                  <span className="ml-auto font-mono text-[11px] text-muted-foreground">
                    Ubuntu 24.04 · up 41 d
                  </span>
                </div>
                <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2.5">
                  <div className="flex flex-col gap-0.5 rounded-[14px] bg-white/5 p-3">
                    <span className="text-[11px] text-muted-foreground">CPU · load 0.42</span>
                    <span className="text-[24px] font-medium">12%</span>
                    <svg
                      width="100%"
                      height="30"
                      viewBox="0 0 120 30"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <polyline
                        points="0,22 15,20 30,23 45,15 60,17 75,9 90,15 105,11 120,13"
                        fill="none"
                        stroke="#FF7A2F"
                        strokeWidth="2"
                      />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-0.5 rounded-[14px] bg-white/5 p-3">
                    <span className="text-[11px] text-muted-foreground">Memory</span>
                    <span className="text-[24px] font-medium">61%</span>
                    <svg
                      width="100%"
                      height="30"
                      viewBox="0 0 120 30"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                    >
                      <polyline
                        points="0,15 20,14 40,15 60,12 80,13 100,11 120,12"
                        fill="none"
                        stroke="#F4F1EC"
                        strokeWidth="1.5"
                      />
                    </svg>
                  </div>
                  <div className="flex flex-col gap-1.5 rounded-[14px] bg-white/5 p-3">
                    <span className="text-[11px] text-muted-foreground">Disk /</span>
                    <span className="text-[24px] font-medium text-[#F7C64B]">87%</span>
                    <div className="h-[6px] rounded-full bg-white/8">
                      <div className="h-[6px] w-[87%] rounded-full bg-[#F7C64B]" />
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1.5 font-mono text-[12px]">
                  <div className="flex items-center gap-2.5 rounded-[12px] bg-white/4 px-3 py-[9px]">
                    <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                      Running
                    </span>
                    <span>nginx</span>
                    <span className="text-muted-foreground">0.3% · 42 MB</span>
                    <span className="ml-auto rounded-full border border-destructive/60 px-3 py-1 [font-family:Outfit,sans-serif] text-destructive">
                      Restart
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 rounded-[12px] bg-white/4 px-3 py-[9px]">
                    <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                      Running
                    </span>
                    <span>shop-api</span>
                    <span className="text-muted-foreground">4.1% · 310 MB</span>
                    <span className="ml-auto rounded-full bg-white/8 px-3 py-1 [font-family:Outfit,sans-serif]">
                      Logs
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="absolute right-[clamp(16px,5%,64px)] bottom-[clamp(16px,6%,56px)] flex w-[min(330px,80%)] flex-col gap-3 rounded-[18px] border-[0.5px] border-white/22 bg-[rgba(30,28,32,0.96)] p-5 [box-shadow:0_30px_70px_rgba(0,0,0,0.55)]">
            <span className="text-[16px] font-semibold">
              Restart nginx on <span className="text-destructive">PROD</span> api-prod?
            </span>
            <span className="text-[13px] leading-[1.5] text-muted-foreground">
              Type the host's name to confirm. macOS asks once more after this.
            </span>
            <label htmlFor="confirm-host" className="text-[11px] font-medium text-muted-foreground">
              Host name
            </label>
            <input
              id="confirm-host"
              value="api-prod"
              readOnly
              className="h-10 rounded-[12px] border border-ember bg-white/5 px-3 py-0 font-mono text-[13px] text-foreground [box-shadow:0_0_0_4px_rgba(255,122,47,0.22)] outline-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="h-9 rounded-full border border-white/14 bg-transparent px-4 py-0 [font-family:inherit] text-[13px] text-foreground"
              >
                Cancel
              </button>
              <button
                type="button"
                className="h-9 rounded-full border-none bg-destructive px-4 py-0 [font-family:inherit] text-[13px] font-medium text-[#1A0B0C]"
              >
                Restart on PROD
              </button>
            </div>
          </div>
        </div>
      </div>
      <Link
        href={routeTo(Routes.Features, FeatureSection.Servers)}
        className="mt-7 inline-block text-[17px]"
      >
        Learn more about Servers ›
      </Link>
    </section>
  );
}

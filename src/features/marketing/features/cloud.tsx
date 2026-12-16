import { FeatureSection } from '@/lib/routes';

export function FeaturesCloud() {
  return (
    <section
      id={FeatureSection.CloudGroup}
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pb-[88px]"
    >
      <div className="mb-7 flex flex-wrap items-start gap-x-7 gap-y-4 border-t border-white/8 pt-7">
        <span className="w-10 pt-3 font-mono text-[14px] text-ember-light">02</span>
        <div className="flex flex-[1_1_420px] flex-col gap-2.5">
          <h2 className="m-0 text-[length:clamp(34px,4.5vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]">
            Servers and cloud
          </h2>
          <p className="m-0 max-w-[620px] text-[18px] leading-[1.5] text-muted-foreground">
            Your Linux servers over your own SSH, your AWS account and your domains. Opt-in, and
            never connected on its own.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-4">
        <article
          id={FeatureSection.Servers}
          className="col-span-4 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 overflow-hidden rounded-card border border-white/9 bg-[#18151A] p-0 lte-900:col-span-6!"
        >
          <div className="flex flex-wrap items-end gap-x-8 gap-y-2 px-6.5 pt-6 pb-0">
            <div className="flex flex-[1_1_280px] flex-col gap-2">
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
                    <rect x="2" y="2" width="20" height="8" rx="2" />
                    <rect x="2" y="14" width="20" height="8" rx="2" />
                    <line x1="6" y1="6" x2="6.01" y2="6" />
                    <line x1="6" y1="18" x2="6.01" y2="18" />
                  </svg>
                </span>
                <span className="text-[13px] font-medium text-ember-light">Servers · SSH</span>
              </div>
              <h3 className="m-0 text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
                Prod is never subtle.
              </h3>
            </div>
            <p className="m-0 flex-[1_1_260px] text-[14px] leading-[1.5] text-muted-foreground">
              Your hosts from ~/.ssh/config, read only after you allow it. No agent on the server,
              no account, no server of ours.
            </p>
          </div>
          <div className="mx-0 mt-5 mb-0 border-t border-t-white/6 bg-glow px-6.5 pt-6.5 pb-0">
            <div className="overflow-hidden rounded-[14px] rounded-br-none rounded-bl-none border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.92)] [background-image:radial-gradient(500px_300px_at_90%_0%,rgba(255,122,47,0.12),transparent_70%)] [box-shadow:0_0_0_0.5px_rgba(0,0,0,0.6),0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[40px] backdrop-saturate-[150%]">
              <div className="relative flex h-[38px] items-center gap-2 border-b border-b-white/6 px-3.5 py-0">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
                <span className="absolute left-1/2 [transform:translateX(-50%)] text-[13px] font-semibold whitespace-nowrap text-foreground/70 lte-760:hidden">
                  Stackroost — Servers
                </span>
              </div>
              <div className="flex">
                <div className="flex flex-[0_0_170px] flex-col gap-[3px] border-r border-r-white/6 bg-[rgba(10,9,11,0.35)] px-2 py-2.5 lte-760:hidden">
                  <span className="px-2 pt-0.5 pb-1 text-[10px] text-muted-foreground">shop</span>
                  <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-transparent px-2.5 py-2">
                    <span className="text-[13px] font-medium">api-staging</span>
                    <span className="ml-auto" />
                    <span className="rounded-full bg-[rgba(124,196,255,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#7CC4FF]">
                      Staging
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/10 px-2.5 py-2">
                    <span className="text-[13px] font-medium">api-prod</span>
                    <span className="ml-auto" />
                    <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                      PROD
                    </span>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-transparent px-2.5 py-2">
                    <span className="text-[13px] font-medium">worker-prod</span>
                    <span className="ml-auto" />
                    <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                      PROD
                    </span>
                  </div>
                </div>
                <div className="flex min-w-0 flex-[1_1_0] flex-col gap-2.5 px-4 pt-3.5 pb-4.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[18px] font-semibold">api-prod</span>
                    <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                      PROD
                    </span>
                    <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                      Healthy
                    </span>
                    <span className="ml-auto" />
                    <span className="font-mono text-[11px] text-muted-foreground">up 41 d</span>
                  </div>
                  <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2">
                    <div className="rounded-[10px] bg-white/5 p-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">CPU</span>
                      <div className="text-[20px] font-medium">12%</div>
                      <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                        <div className="h-[6px] w-[12%] bg-ember" />
                      </div>
                    </div>
                    <div className="rounded-[10px] bg-white/5 p-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">Memory</span>
                      <div className="text-[20px] font-medium">61%</div>
                      <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                        <div className="h-[6px] w-[61%] bg-foreground" />
                      </div>
                    </div>
                    <div className="rounded-[10px] bg-white/5 p-2.5">
                      <span className="font-mono text-[11px] text-muted-foreground">Disk /</span>
                      <div className="text-[20px] font-medium text-[#F7C64B]">87%</div>
                      <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                        <div className="h-[6px] w-[87%] bg-[#F7C64B]" />
                      </div>
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-[rgba(247,198,75,0.10)] px-2.5 py-2">
                    <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                      Issue
                    </span>
                    <span className="text-[12px]">Disk / is 87 % full.</span>
                    <span className="ml-auto" />
                    <span className="font-mono text-[11px] text-muted-foreground">
                      docker system df
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div className="px-6.5 pt-4 pb-5.5">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Grouped by project, prod last
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Overview with sparklines
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Containers, systemd, PM2
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Issues with fixes
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Host shell
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Typed-name prod confirm
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Dead-man's switch on lock
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                [PROD] in the menu bar
              </span>
            </div>
          </div>
        </article>
        <article
          id={FeatureSection.Tunnels}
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
                <path d="m16 3 4 4-4 4" />
                <path d="M20 7H4" />
                <path d="m8 21-4-4 4-4" />
                <path d="M4 17h16" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">SSH Tunnels</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Reach a remote database like it's local.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Forward a local port over a connection you trust.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex items-center gap-1.5">
              <div className="flex-1 rounded-[12px] bg-white/5 p-2.5 text-center">
                <span className="font-mono text-[11px] text-foreground">127.0.0.1</span>
                <br />
                <span className="font-mono text-[11px] text-muted-foreground">:15432</span>
              </div>
              <span className="text-ember-light">→</span>
              <div className="flex-1 rounded-[12px] bg-ember/12 p-2.5 text-center">
                <span className="font-mono text-[11px] text-ember-light">api-staging</span>
                <br />
                <span className="font-mono text-[11px] text-muted-foreground">ssh</span>
              </div>
              <span className="text-ember-light">→</span>
              <div className="flex-1 rounded-[12px] bg-white/5 p-2.5 text-center">
                <span className="font-mono text-[11px] text-foreground">db.internal</span>
                <br />
                <span className="font-mono text-[11px] text-muted-foreground">:5432</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Binds to 127.0.0.1 only
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Shares the SSH connection
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Databases connect through it
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Backups}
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
                <rect x="2" y="3" width="20" height="5" rx="1" />
                <path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" />
                <path d="M10 12h4" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Backups</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Dumps you can find when you need them.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Database dumps and .env archives, readable by you only.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                  Done
                </span>
                <span className="font-mono text-[11px] text-foreground">
                  app-dev.sql.gz · 48 MB
                </span>
                <span className="ml-auto" />
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
                  0600
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-[rgba(124,196,255,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#7CC4FF]">
                  Running
                </span>
                <div className="flex-1">
                  <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                    <div className="h-[6px] w-[45%] bg-ember" />
                  </div>
                </div>
                <span className="font-mono text-[11px] text-muted-foreground">staging-db</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Local or over SSH
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              .env archives
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Owner-only files
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              No shell
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Cloud}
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
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Cloud AWS</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            EC2 at a glance, prod protected.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Profiles and instances through the official aws CLI.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                  running
                </span>
                <span className="font-mono text-[11px] text-foreground">web-staging</span>
                <span className="ml-auto" />
                <span className="rounded-full border border-white/16 px-3 py-1 text-[12px] whitespace-nowrap">
                  Stop
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                  running
                </span>
                <span className="font-mono text-[11px] text-foreground">api-prod</span>
                <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                  PROD
                </span>
                <span className="ml-auto" />
                <span className="rounded-full border border-destructive/60 px-3 py-1 text-[12px] whitespace-nowrap text-destructive">
                  Reboot…
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Switch profiles
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Start, stop, reboot
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Typed name on prod
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Cost Explorer on click
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Domains}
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
                <circle cx="12" cy="12" r="9" />
                <path d="M3 12h18" />
                <path d="M12 3a14 14 0 0 1 0 18" />
                <path d="M12 3a14 14 0 0 0 0 18" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Domains & Uptime</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Catch expiring certificates first.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            DNS, SSL and registration expiry, plus uptime monitors.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex gap-2">
              <div className="flex-1 rounded-[12px] bg-[rgba(247,198,75,0.10)] p-3">
                <span className="font-mono text-[11px] text-muted-foreground">SSL expires in</span>
                <div className="text-[26px] font-medium text-[#F7C64B]">12 days</div>
              </div>
              <div className="flex-1 rounded-[12px] bg-white/5 p-3">
                <span className="font-mono text-[11px] text-muted-foreground">Uptime check</span>
                <div className="text-[26px] font-medium">142 ms</div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              DNS by record type
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Propagation check
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              RDAP expiry
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Alerts under 14 days
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}

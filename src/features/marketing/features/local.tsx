import { FeatureSection } from '@/lib/routes';

export function FeaturesLocal() {
  return (
    <section
      id={FeatureSection.Local}
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pb-[88px]"
    >
      <div className="mb-7 flex flex-wrap items-start gap-x-7 gap-y-4 border-t border-white/8 pt-7">
        <span className="w-10 pt-3 font-mono text-[14px] text-ember-light">01</span>
        <div className="flex flex-[1_1_420px] flex-col gap-2.5">
          <h2 className="m-0 text-[length:clamp(34px,4.5vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]">
            Local development
          </h2>
          <p className="m-0 max-w-[620px] text-[18px] leading-[1.5] text-muted-foreground">
            The services, ports, containers and repos you touch every day.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-4">
        <article
          id={FeatureSection.Services}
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
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </span>
                <span className="text-[13px] font-medium text-ember-light">
                  Homebrew · Services, Packages, Sessions
                </span>
              </div>
              <h3 className="m-0 text-[30px] leading-[1.15] font-semibold tracking-[-0.02em]">
                Real health, not fake green.
              </h3>
            </div>
            <p className="m-0 flex-[1_1_260px] text-[14px] leading-[1.5] text-muted-foreground">
              Stackroost pings Redis, Postgres, MySQL and MongoDB itself. A service brew calls
              "started" that isn't answering shows as Not responding.
            </p>
          </div>
          <div className="mx-0 mt-5 mb-0 border-t border-t-white/6 bg-glow px-6.5 pt-6.5 pb-0">
            <div className="overflow-hidden rounded-[14px] rounded-br-none rounded-bl-none border-[0.5px] border-white/22 bg-[rgba(22,19,23,0.92)] [background-image:radial-gradient(500px_300px_at_90%_0%,rgba(255,122,47,0.12),transparent_70%)] [box-shadow:0_0_0_0.5px_rgba(0,0,0,0.6),0_30px_70px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-[40px] backdrop-saturate-[150%]">
              <div className="relative flex h-[38px] items-center gap-2 border-b border-b-white/6 px-3.5 py-0">
                <span className="h-3 w-3 rounded-full bg-[#FF5F57]" />
                <span className="h-3 w-3 rounded-full bg-[#FEBC2E]" />
                <span className="h-3 w-3 rounded-full bg-[#28C840]" />
                <span className="absolute left-1/2 [transform:translateX(-50%)] text-[13px] font-semibold whitespace-nowrap text-foreground/70 lte-760:hidden">
                  Stackroost — Services
                </span>
              </div>
              <div className="flex flex-col gap-2.5 px-4 pt-3.5 pb-4.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[20px] font-semibold">Services</span>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    Homebrew · 6 managed · 3 running
                  </span>
                  <span className="ml-auto flex gap-1.5">
                    <span className="rounded-full bg-ember px-3 py-1 text-[12px] font-medium whitespace-nowrap text-[#1A0F08]">
                      Start all
                    </span>
                    <span className="rounded-full bg-white/8 px-3 py-1 text-[12px] whitespace-nowrap">
                      Grid
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="flex min-w-0 flex-[1_1_150px] flex-col gap-2 rounded-[12px] bg-white/5 p-3">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[13px] font-semibold">PostgreSQL</span>
                      <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                        Healthy
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      postgresql@16 · :5432 · 214 MB
                    </span>
                    <div className="flex gap-1.5">
                      <span className="rounded-full border border-white/16 px-3 py-1 text-[12px] whitespace-nowrap">
                        Stop
                      </span>
                      <span className="rounded-full bg-white/8 px-3 py-1 text-[12px] whitespace-nowrap">
                        CLI
                      </span>
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-[1_1_150px] flex-col gap-2 rounded-[12px] bg-white/5 p-3">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[13px] font-semibold">Redis</span>
                      <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                        Not responding
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      PING timed out after 2 s
                    </span>
                    <div className="flex gap-1.5">
                      <span className="rounded-full border border-white/16 px-3 py-1 text-[12px] whitespace-nowrap">
                        Restart
                      </span>
                      <span className="rounded-full bg-white/8 px-3 py-1 text-[12px] whitespace-nowrap">
                        Logs
                      </span>
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-[1_1_150px] flex-col gap-2 rounded-[12px] bg-white/5 p-3">
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[13px] font-semibold">MySQL</span>
                      <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
                        Stopped
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      mysql · :3306 · unlinked
                    </span>
                    <div className="flex gap-1.5">
                      <span className="rounded-full bg-foreground px-3 py-1 text-[12px] font-medium whitespace-nowrap text-ink">
                        Start
                      </span>
                      <span className="rounded-full bg-white/8 px-3 py-1 text-[12px] whitespace-nowrap">
                        Link
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-[rgba(247,198,75,0.10)] px-2.5 py-2">
                  <span className="text-[12px] text-[#F7C64B]">
                    Port 27017 is already used by mongod (PID 3121). Start MongoDB anyway?
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="px-6.5 pt-4 pb-5.5">
            <div className="flex flex-wrap gap-1.5">
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Start, stop, restart
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Start all with one confirm
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Port-conflict warning
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Linked vs unlinked
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Switch versions
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Outdated packages and dependents
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                Session history
              </span>
              <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
                CLI and logs in the terminal
              </span>
            </div>
          </div>
        </article>
        <article
          id={FeatureSection.Ports}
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
                <path d="M12 22v-5" />
                <path d="M9 8V2" />
                <path d="M15 8V2" />
                <path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Ports</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Find what's on :3000, and free it.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Every listening port with process, PID, CPU and memory.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="font-mono text-[11px] text-ember-light">★ 3000</span>
                <span className="text-[12px] font-medium">node</span>
                <span className="ml-auto" />
                <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                  Detached
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="font-mono text-[11px] text-ember-light">★ 5173</span>
                <span className="text-[12px] font-medium">vite</span>
                <span className="ml-auto" />
                <span className="rounded-full bg-white/8 px-3 py-1 text-[12px] whitespace-nowrap">
                  Open ↗
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="font-mono text-[11px] text-muted-foreground">5432</span>
                <span className="text-[12px] font-medium">postgres</span>
                <span className="ml-auto" />
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
                  Homebrew
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Detached-process detector
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Project owner
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Favourite ports
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Kill, Force, Kill with admin
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Docker}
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
                <path d="M21 8 12 3 3 8v8l9 5 9-5z" />
                <path d="m3 8 9 5 9-5" />
                <path d="M12 13v8" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Docker</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Compose stacks without the CLI.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Containers and compose projects on your Mac, with live logs.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-success/14 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-success">
                  Running
                </span>
                <span className="font-mono text-[11px] text-foreground">shop-api-web-1</span>
                <span className="ml-auto" />
                <span className="rounded-full bg-white/8 px-3 py-1 text-[12px] whitespace-nowrap">
                  Logs
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                  Restarting
                </span>
                <span className="font-mono text-[11px] text-foreground">shop-api-worker-1</span>
                <span className="ml-auto" />
                <span className="rounded-full border border-destructive/60 px-3 py-1 text-[12px] whitespace-nowrap text-destructive">
                  Remove
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Start, stop, restart, remove
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Live logs
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Shell inside
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Local socket only
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Databases}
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
                <ellipse cx="12" cy="5" rx="9" ry="3" />
                <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
                <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Databases</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            A database client that won't bite.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Postgres, MySQL, MongoDB and Redis, direct or through a tunnel.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="relative h-27 rounded-[14px] bg-white/3">
              <div className="absolute top-4.5 left-[8%] rounded-[10px] border-[0.5px] border-white/20 bg-[#1E1C20] px-2.5 py-[7px] font-mono text-[10px]">
                accounts
              </div>
              <div className="absolute top-14.5 left-[40%] rounded-[10px] border border-ember bg-[#1E1C20] px-2.5 py-[7px] font-mono text-[10px] [box-shadow:0_0_0_3px_rgba(255,122,47,0.22)]">
                orders
              </div>
              <div className="absolute top-4.5 right-[8%] rounded-[10px] border-[0.5px] border-white/20 bg-[#1E1C20] px-2.5 py-[7px] font-mono text-[10px]">
                order_items
              </div>
              <div className="absolute top-10.5 left-[27%] h-[2px] w-[16%] [transform:rotate(25deg)] bg-ember" />
              <div className="absolute top-10.5 right-[27%] h-[2px] w-[16%] [transform:rotate(-25deg)] bg-ember" />
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Read-only by default
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Follow foreign keys
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Schema and indexes
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Whole-database diagram
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Export SVG, PNG, Mermaid
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Keychain passwords
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Kafka}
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
                <circle cx="6" cy="12" r="2.5" />
                <circle cx="18" cy="6" r="2.5" />
                <circle cx="18" cy="18" r="2.5" />
                <path d="m8.3 11 7.4-4" />
                <path d="m8.3 13 7.4 4" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Kafka</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            See consumer lag at a glance.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Brokers, topics, consumer groups and messages, without another tool.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="font-mono text-[11px] text-foreground">orders-indexer</span>
                  <span className="font-mono text-[11px] text-muted-foreground">lag 0</span>
                </div>
                <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                  <div className="h-[6px] w-[2%] bg-success" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="font-mono text-[11px] text-foreground">email-sender</span>
                  <span className="font-mono text-[11px] text-muted-foreground">lag 18,402</span>
                </div>
                <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                  <div className="h-[6px] w-[86%] bg-[#F7C64B]" />
                </div>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex justify-between">
                  <span className="font-mono text-[11px] text-foreground">analytics-sink</span>
                  <span className="font-mono text-[11px] text-muted-foreground">lag 112</span>
                </div>
                <div className="h-[6px] overflow-hidden rounded-full bg-white/7">
                  <div className="h-[6px] w-[14%] bg-[#7CC4FF]" />
                </div>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              TLS, SASL, custom CA
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Partitions and offsets
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Read by offset or time
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Filter by key or text
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Projects}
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
                <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Projects</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Every repo's state at a glance.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Git status, saved workspaces and pull requests through your own gh CLI.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="text-[13px] font-semibold">web-app</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  main · 3 changed · ↑1
                </span>
                <span className="ml-auto" />
                <span className="rounded-full bg-[rgba(124,196,255,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#7CC4FF]">
                  PR #128
                </span>
                <span className="rounded-full bg-foreground px-3 py-1 text-[12px] font-medium whitespace-nowrap text-ink">
                  Start workspace
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="text-[13px] font-semibold">api-server</span>
                <span className="font-mono text-[11px] text-muted-foreground">
                  feature/billing · ↓4
                </span>
                <span className="ml-auto" />
                <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                  Behind
                </span>
                <span className="rounded-full border border-white/16 px-3 py-1 text-[12px] whitespace-nowrap">
                  Fetch
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Branch, ahead, behind
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              git fetch
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Delete merged branches
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Workspaces start services
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Saved commands
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              PR status
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Releases}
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
                <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Release Config</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Versions and build numbers, side by side.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            A read-only scan of pubspec.yaml, package.json and Fastlane.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="text-[13px] font-semibold">mobile</span>
                <span className="font-mono text-[11px] text-muted-foreground">pubspec.yaml</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-foreground">2.4.0 (118)</span>
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
                  beta
                </span>
                <span className="rounded-full bg-white/8 px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-muted-foreground">
                  release
                </span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="text-[13px] font-semibold">web-app</span>
                <span className="font-mono text-[11px] text-muted-foreground">package.json</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-foreground">1.9.3</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Version names
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Build numbers
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Fastlane lanes
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Reads only
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}

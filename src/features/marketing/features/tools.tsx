import { FeatureSection } from '@/lib/routes';

export function FeaturesTools() {
  return (
    <section
      id={FeatureSection.ToolsGroup}
      className="mx-auto max-w-[1200px] scroll-mt-20 px-6 pb-[88px]"
    >
      <div className="mb-7 flex flex-wrap items-start gap-x-7 gap-y-4 border-t border-white/8 pt-7">
        <span className="w-10 pt-3 font-mono text-[14px] text-ember-light">04</span>
        <div className="flex flex-[1_1_420px] flex-col gap-2.5">
          <h2 className="m-0 text-[length:clamp(34px,4.5vw,52px)] leading-[1.04] font-semibold tracking-[-0.03em]">
            Tools
          </h2>
          <p className="m-0 max-w-[620px] text-[18px] leading-[1.5] text-muted-foreground">
            The small things you reach for between the big ones, all offline or local.
          </p>
        </div>
      </div>
      <div className="grid grid-cols-6 gap-4">
        <article
          id={FeatureSection.Terminal}
          className="col-span-4 flex min-w-0 scroll-mt-[90px] flex-col gap-2.5 rounded-card p-[22px] glass lte-900:col-span-6!"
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
            <span className="text-[13px] font-medium text-ember-light">Terminal</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            A real terminal, where you need it.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            A drawer shared by every module, with up to 8 tabs.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="overflow-hidden rounded-[14px] border-[0.5px] border-white/14 bg-[rgba(10,9,11,0.9)]">
              <div className="flex gap-1 border-b border-b-white/8 p-1.5 font-mono text-[11px]">
                <span className="rounded-[8px] bg-white/10 px-2.5 py-1">psql · postgresql@16</span>
                <span className="px-2.5 py-1 text-muted-foreground">ssh · api-staging</span>
                <span className="px-2.5 py-1 text-muted-foreground">logs · web-1</span>
              </div>
              <pre className="m-0 px-3.5 py-3 font-mono text-[12px] leading-[1.65] whitespace-pre-wrap text-foreground">
                {'app_dev=# '}
                <span className="text-ember-light">{'select count(*) from orders;'}</span>
                {'\n count\n-------\n 48210\napp_dev=# '}
                <span className="inline-block h-[14px] w-[7px] bg-ember align-middle" />
              </pre>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Service CLIs and logs
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              SSH shells
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Container shells
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Focuses an open tab
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Never kills a busy prod terminal
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Claude}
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
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Claude Chats</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Your Claude Code history, tidy.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Live and archived chats per project.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="size-3.5 shrink-0 rounded-full bg-ember" />
                <span className="text-[12px] font-medium">Refactor billing webhooks</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-muted-foreground">41 d</span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="size-3.5 shrink-0 rounded-full bg-ember" />
                <span className="text-[12px] font-medium">Fix flaky login test</span>
                <span className="ml-auto" />
                <span className="font-mono text-[11px] text-muted-foreground">35 d</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Archive by age
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Restore or delete
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Search
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Retention
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Daily auto-archive
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Toolbox}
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
                <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Dev Toolbox</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Converters that never leave your Mac.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Offline and in memory.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="rounded-[12px] bg-white/5 px-3 py-2.5 font-mono text-[12px] leading-[1.7]">
              ^(\d{'{'}3{'}'})-(\d{'{'}4{'}'})$
              <br />
              <span className="rounded-[4px] bg-ember/25 px-[3px] py-0">555-0142</span>{' '}
              <span className="text-muted-foreground">· 1 match</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              JSON
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Base64 and URL
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Timestamps
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Colours
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Regex
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Cron
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              MD5, SHA
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              UUID v4, v7
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              JWT
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Secrets}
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
                <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
                <circle cx="16.5" cy="7.5" r=".5" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">Secrets Scanner</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Find the key you committed by accident.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Read-only, and only where you allow it.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-destructive/14 px-2.5 py-1 text-[12px] font-semibold whitespace-nowrap text-destructive">
                  Committed
                </span>
                <span className="font-mono text-[11px] text-foreground">AKIA••••••••3QXZ</span>
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-2 rounded-[12px] bg-white/5 px-2.5 py-2">
                <span className="rounded-full bg-[rgba(247,198,75,0.14)] px-2.5 py-1 text-[12px] font-medium whitespace-nowrap text-[#F7C64B]">
                  Not ignored
                </span>
                <span className="font-mono text-[11px] text-foreground">web-app/.env.local</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              AWS, Stripe, GitHub tokens
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Unignored .env
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Shell history
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Values masked
            </span>
          </div>
        </article>
        <article
          id={FeatureSection.Ai}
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
                <path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z" />
              </svg>
            </span>
            <span className="text-[13px] font-medium text-ember-light">AI Explain</span>
          </div>
          <h3 className="m-0 text-[22px] leading-[1.15] font-semibold tracking-[-0.02em]">
            Ask about an error. It stays on your Mac.
          </h3>
          <p className="m-0 text-[14px] leading-[1.5] text-muted-foreground">
            Local Ollama only, secrets masked first.
          </p>
          <div className="mt-auto pt-1.5">
            <div className="flex flex-col gap-1.5">
              <div className="rounded-[12px] bg-white/5 px-3 py-2.5 font-mono text-[11px] leading-[1.6]">
                ECONNREFUSED 127.0.0.1:5432
                <br />
                postgres://app:<span className="text-ember-light">[masked]</span>@localhost
              </div>
              <span className="text-[12px] text-muted-foreground">
                PostgreSQL is probably stopped. Start it in Services.
              </span>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              127.0.0.1:11434 only
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Errors and logs
            </span>
            <span className="rounded-full border-[0.5px] border-white/14 px-[9px] py-1 text-[11px] text-muted-foreground">
              Secret masking
            </span>
          </div>
        </article>
      </div>
    </section>
  );
}

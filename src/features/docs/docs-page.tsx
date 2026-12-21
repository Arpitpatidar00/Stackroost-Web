import Link from 'next/link';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Container, Eyebrow, Lead, ModuleChip, SectionHeading } from '@/components/shared/page';
import { config } from '@/lib/config';
import { cn } from '@/lib/utils';
import {
  AccountSection,
  DocsSection,
  FeatureSection,
  Routes,
  routeTo,
  sectionHref,
} from '@/lib/routes';
import { supportLine } from '@/features/marketing/home/copy';
import { HashScroll } from '@/features/marketing/hash-scroll';
import { DownloadLink } from '@/components/shared/download-link';
import { InstallCommand } from '@/components/shared/install-command';

interface DocsTopic {
  id: DocsSection;
  title: string;
  body: ReactNode;
}

const SHORTCUTS: [string, string][] = [
  ['⌘K', 'Search or jump to anything'],
  ['⌘1 … ⌘N', 'Switch tabs in sidebar order'],
  ['⌘F', 'Search the current tab'],
  ['⌘,', 'Open Settings'],
  ['⌘Q', 'Quit, closing terminals and SSH'],
];

const text = 'm-0 text-[15.5px] leading-[1.7] text-[#d6d1ca]';
const list =
  'm-0 flex list-disc flex-col gap-2 pl-5 text-[15px] leading-[1.65] text-muted-foreground';
const inline = 'text-foreground underline decoration-foreground/40 underline-offset-4';

/** The steps and guides, in reading order. Support only when there is an address to write to. */
function topics(): DocsTopic[] {
  const all: (DocsTopic | false)[] = [
    {
      id: DocsSection.Install,
      title: 'Install Stackroost',
      body: (
        <>
          <p className={text}>Stackroost runs on macOS 11 or later, on {config.supportedMacs}.</p>
          <p className={text}>
            The quickest way is one Terminal command. It downloads the latest release, checks its
            signature, installs it in Applications and opens it:
          </p>
          <InstallCommand className="self-start" />
          <p className={text}>Or install it by hand:</p>
          <ol className={cn(list, 'list-decimal')}>
            <li>
              <DownloadLink className={inline}>Download Stackroost for macOS</DownloadLink>.
            </li>
            <li>Open the download and drag Stackroost to Applications.</li>
            <li>Open it. Stackroost lives in your menu bar.</li>
          </ol>
          <p className={text}>
            The first time you open a downloaded copy, macOS may say it can&apos;t verify the
            developer. Open System Settings → Privacy &amp; Security and click Open Anyway. The
            Terminal install skips that step.
          </p>
        </>
      ),
    },
    {
      id: DocsSection.Licence,
      title: 'Activate your licence',
      body: (
        <>
          <p className={text}>
            Your licence key is in the email we sent when you subscribed, and in your{' '}
            <Link href={routeTo(Routes.Account, AccountSection.Licence)} className={inline}>
              account
            </Link>
            . No plan yet?{' '}
            <Link href={Routes.Pricing} className={inline}>
              Pick one
            </Link>
            .
          </p>
          <ol className={cn(list, 'list-decimal')}>
            <li>Open Stackroost › Settings › License.</li>
            <li>Paste the key. This Mac takes one seat.</li>
          </ol>
          <p className={text}>
            The plan is checked offline and renews in the background, so Stackroost keeps working
            without a connection.
          </p>
        </>
      ),
    },
    {
      id: DocsSection.Modules,
      title: 'Pick your modules',
      body: (
        <p className={text}>
          On first launch, turn on the modules you use: services, ports, Docker, databases, servers
          and more. Change them any time in Settings. Your plan decides which modules are available;{' '}
          <Link href={Routes.Features} className={inline}>
            see every module
          </Link>
          .
        </p>
      ),
    },
    {
      id: DocsSection.Servers,
      title: 'Connect your first server',
      body: (
        <>
          <p className={text}>
            Stackroost reads your hosts from <code>~/.ssh/config</code>, only after you allow it.
            There is no agent on the server, no account, and no server of ours: it connects over
            your own SSH.
          </p>
          <ul className={list}>
            <li>Hosts are grouped by project, with prod last.</li>
            <li>Mark a host as prod: actions on it ask you to type its name first.</li>
            <li>While a prod host is open, the menu bar shows [PROD].</li>
            <li>
              Reach a remote database like it’s local with an{' '}
              <Link href={routeTo(Routes.Features, FeatureSection.Tunnels)} className={inline}>
                SSH tunnel
              </Link>
              : it binds to 127.0.0.1 only.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: DocsSection.Databases,
      title: 'Add a database',
      body: (
        <>
          <p className={text}>
            Connect to Postgres, MySQL, MongoDB and Redis, directly or through an SSH tunnel.
          </p>
          <ul className={list}>
            <li>Connections are read-only by default.</li>
            <li>Passwords are kept in your Keychain.</li>
            <li>Follow foreign keys, and see the schema, indexes and a whole-database diagram.</li>
          </ul>
        </>
      ),
    },
    {
      id: DocsSection.Shortcuts,
      title: 'Keyboard shortcuts',
      body: (
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-5 gap-y-2.5">
          {SHORTCUTS.map(([keys, what]) => (
            <div key={keys} className="contents">
              <dt className="font-mono text-[14px] text-foreground">{keys}</dt>
              <dd className="m-0 text-[15px] text-muted-foreground">{what}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      id: DocsSection.Account,
      title: 'Your account and Macs',
      body: (
        <>
          <p className={text}>
            Sign in with Google or an emailed link to manage your plan, Macs, licence key and
            billing.
          </p>
          <ul className={list}>
            <li>Deactivate a Mac you no longer use to free its seat.</li>
            <li>Replace your licence key if it has leaked: the new key is shown once.</li>
          </ul>
          <div>
            <Button asChild variant="line" size="pill" className="h-[38px] text-[14px]">
              <Link href={Routes.Account}>Go to your account ›</Link>
            </Button>
          </div>
        </>
      ),
    },
    !!config.supportEmail && {
      id: DocsSection.Support,
      title: 'Get support',
      body: (
        <p className={text}>
          Ask a question or report a bug at{' '}
          <a href={`mailto:${config.supportEmail}`} className={inline}>
            {config.supportEmail}
          </a>
          . {supportLine}
        </p>
      ),
    },
  ];
  return all.filter((t): t is DocsTopic => !!t);
}

/** `/docs`: install, activate, and the first guides. */
export function DocsPage() {
  const sections = topics();
  return (
    <HashScroll>
      <div className="pt-9 pb-24">
        <Container className="flex max-w-[980px] flex-col gap-9">
          <header className="flex flex-col gap-4">
            <Eyebrow>Docs</Eyebrow>
            <SectionHeading asChild className="text-[length:clamp(38px,5.5vw,60px)]">
              <h1>Up and running in minutes.</h1>
            </SectionHeading>
            <Lead className="max-w-[720px]">
              Install Stackroost, activate your licence, then connect your servers and databases.
            </Lead>
          </header>

          <nav aria-label="Table of contents" className="flex flex-wrap gap-2">
            {sections.map((s, i) => (
              <ModuleChip
                key={s.id}
                href={sectionHref(s.id)}
                className="h-[34px] pr-3.5 pl-2"
                bubbleClassName="w-6 font-mono text-[11px]"
                icon={String(i + 1).padStart(2, '0')}
              >
                {s.title}
              </ModuleChip>
            ))}
          </nav>

          <div className="flex flex-col gap-[18px]">
            {sections.map((s, i) => (
              <Card asChild key={s.id} className="scroll-mt-[84px] gap-3.5">
                <section id={s.id}>
                  <div className="flex flex-wrap items-baseline gap-3">
                    <span className="font-mono text-[13px] font-medium text-ember-light">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h2 className="m-0 text-[22px] font-semibold tracking-[-0.02em]">{s.title}</h2>
                  </div>
                  {s.body}
                </section>
              </Card>
            ))}
          </div>
        </Container>
      </div>
    </HashScroll>
  );
}

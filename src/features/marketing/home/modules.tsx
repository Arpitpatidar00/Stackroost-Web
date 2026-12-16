import Link from 'next/link';
import { FeatureSection, Routes, routeTo } from '@/lib/routes';

export function HomeModules() {
  return (
    <section className="mx-auto my-0 max-w-[1200px] px-6 pt-0 pb-24">
      <div className="mb-8 flex flex-wrap items-end gap-5">
        <div className="flex flex-[1_1_460px] flex-col gap-4">
          <p className="m-0 text-[17px] font-medium text-ember-light">Every module</p>
          <h2 className="m-0 text-[length:clamp(36px,5vw,64px)] leading-[1.04] font-semibold tracking-[-0.035em]">
            And everything else you run.
          </h2>
        </div>
        <Link
          href={Routes.Features}
          className="inline-flex h-11 items-center rounded-full border border-white/14 px-5.5 py-0 text-[15px] text-foreground"
        >
          See every feature ›
        </Link>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(520px,1fr))] gap-4">
        <div className="flex flex-col gap-3.5 rounded-[28px] p-5.5 glass">
          <div className="flex items-baseline justify-between">
            <span className="text-[17px] font-semibold">Local development</span>
            <span className="font-mono text-[12px] text-muted-foreground">7 modules</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={routeTo(Routes.Features, FeatureSection.Services)}
              title="Services, packages, sessions"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Homebrew
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Ports)}
              title="Detached processes, kill safely"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Ports
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Docker)}
              title="Containers, compose, live logs"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Docker
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Databases)}
              title="Read-only client, schema map"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Databases
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Kafka)}
              title="Topics, consumer lag, messages"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Kafka
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Projects)}
              title="Git status, workspaces, PRs"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Projects
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Releases)}
              title="Versions, builds, Fastlane"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Release Config
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3.5 rounded-[28px] p-5.5 glass">
          <div className="flex items-baseline justify-between">
            <span className="text-[17px] font-semibold">Servers and cloud</span>
            <span className="font-mono text-[12px] text-muted-foreground">5 modules</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={routeTo(Routes.Features, FeatureSection.Servers)}
              title="SSH health, issues, containers"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Servers
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Tunnels)}
              title="Remote services on a local port"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              SSH Tunnels
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Backups)}
              title="Database dumps, .env archives"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Backups
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Cloud)}
              title="EC2, prod protection, costs"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Cloud AWS
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Domains)}
              title="DNS, SSL expiry, monitors"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Domains & Uptime
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3.5 rounded-[28px] p-5.5 glass">
          <div className="flex items-baseline justify-between">
            <span className="text-[17px] font-semibold">Your Mac</span>
            <span className="font-mono text-[12px] text-muted-foreground">4 modules</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={routeTo(Routes.Features, FeatureSection.Doctor)}
              title="Honest, read-only health checks"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Doctor
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Storage)}
              title="Storage, memory, energy"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Mac Clean
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Network)}
              title="Bandwidth, hosts, chaos proxy"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Network & Chaos
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Devices)}
              title="iOS and Android devices"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Simulators & AVDs
            </Link>
          </div>
        </div>
        <div className="flex flex-col gap-3.5 rounded-[28px] p-5.5 glass">
          <div className="flex items-baseline justify-between">
            <span className="text-[17px] font-semibold">Tools</span>
            <span className="font-mono text-[12px] text-muted-foreground">5 modules</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={routeTo(Routes.Features, FeatureSection.Claude)}
              title="Archive Claude Code history"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Claude Chats
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Terminal)}
              title="Built in, up to 8 tabs"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Terminal
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Toolbox)}
              title="JSON, regex, cron, JWT"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Dev Toolbox
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Secrets)}
              title="Leaked keys, unignored .env"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              Secrets Scanner
            </Link>
            <Link
              href={routeTo(Routes.Features, FeatureSection.Ai)}
              title="Local Ollama, secrets masked"
              className="inline-flex h-[34px] items-center gap-2 rounded-full border-[0.5px] border-white/12 bg-white/6 py-0 pr-3 pl-1.5 text-[14px] font-medium text-foreground"
            >
              <span className="flex h-[26px] w-[26px] items-center justify-center rounded-full bg-ember/16 text-ember-light">
                <svg
                  width="14"
                  height="14"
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
              AI Explain
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

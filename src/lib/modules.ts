import { FeatureSection } from '@/lib/routes';

/**
 * The modules the website names, as designed. Each lists the app module ids
 * (stackroost-backend src/domain/catalog/modules.ts) it needs; a plan includes
 * one only when it grants every id, so the page always says exactly what the
 * licence unlocks. Terminal needs none: the app never gates it.
 */
export interface SiteModule {
  label: string;
  /** Anchor on the features page. */
  anchor: FeatureSection;
  /** Inner markup of a 24×24 stroke icon. */
  icon: string;
  group: (typeof MODULE_GROUPS)[number];
  ids: string[];
}

export const MODULE_GROUPS = [
  'Local development',
  'Servers and cloud',
  'Your Mac',
  'Tools',
] as const;

export const MODULES: SiteModule[] = [
  {
    label: 'Homebrew',
    anchor: FeatureSection.Services,
    group: 'Local development',
    ids: ['homebrew'],
    icon: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  },
  {
    label: 'Ports',
    anchor: FeatureSection.Ports,
    group: 'Local development',
    ids: ['ports'],
    icon: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  },
  {
    label: 'Docker',
    anchor: FeatureSection.Docker,
    group: 'Local development',
    ids: ['docker'],
    icon: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5"/><path d="M12 13v8"/>',
  },
  {
    label: 'Projects',
    anchor: FeatureSection.Projects,
    group: 'Local development',
    ids: ['projects'],
    icon: '<path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  },
  {
    label: 'Databases',
    anchor: FeatureSection.Databases,
    group: 'Local development',
    ids: ['databases'],
    icon: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',
  },
  {
    label: 'Kafka',
    anchor: FeatureSection.Kafka,
    group: 'Local development',
    ids: ['kafka'],
    icon: '<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.3 11 7.4-4"/><path d="m8.3 13 7.4 4"/>',
  },
  {
    label: 'Release Config',
    anchor: FeatureSection.Releases,
    group: 'Local development',
    ids: ['releases'],
    icon: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
  },
  {
    label: 'Servers',
    anchor: FeatureSection.Servers,
    group: 'Servers and cloud',
    ids: ['remote'],
    icon: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><line x1="6" y1="6" x2="6.01" y2="6"/><line x1="6" y1="18" x2="6.01" y2="18"/>',
  },
  {
    label: 'SSH Tunnels',
    anchor: FeatureSection.Tunnels,
    group: 'Servers and cloud',
    ids: ['remote'],
    icon: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
  },
  {
    label: 'Backups',
    anchor: FeatureSection.Backups,
    group: 'Servers and cloud',
    ids: ['backups'],
    icon: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
  },
  {
    label: 'Cloud AWS',
    anchor: FeatureSection.Cloud,
    group: 'Servers and cloud',
    ids: ['cloud'],
    icon: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  },
  {
    label: 'Domains & Uptime',
    anchor: FeatureSection.Domains,
    group: 'Servers and cloud',
    ids: ['domains'],
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/>',
  },
  {
    label: 'Doctor',
    anchor: FeatureSection.Doctor,
    group: 'Your Mac',
    ids: ['doctor'],
    icon: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="M9 12h6"/><path d="M12 9v6"/>',
  },
  {
    label: 'Mac Clean',
    anchor: FeatureSection.Storage,
    group: 'Your Mac',
    ids: ['maclean'],
    icon: '<line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/><line x1="6" y1="16" x2="6.01" y2="16"/>',
  },
  {
    label: 'Network & Chaos',
    anchor: FeatureSection.Network,
    group: 'Your Mac',
    ids: ['network'],
    icon: '<path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',
  },
  {
    label: 'Simulators & AVDs',
    anchor: FeatureSection.Devices,
    group: 'Your Mac',
    ids: ['devices'],
    icon: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
  },
  {
    label: 'Claude Chats',
    anchor: FeatureSection.Claude,
    group: 'Tools',
    ids: ['claude'],
    icon: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  },
  {
    label: 'Terminal',
    anchor: FeatureSection.Terminal,
    group: 'Tools',
    ids: [],
    icon: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="m7 11 2-2-2-2"/><path d="M11 13h4"/>',
  },
  {
    label: 'Dev Toolbox',
    anchor: FeatureSection.Toolbox,
    group: 'Tools',
    ids: ['toolbox'],
    icon: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
  },
  {
    label: 'Secrets Scanner',
    anchor: FeatureSection.Secrets,
    group: 'Tools',
    ids: ['secrets'],
    icon: '<path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z"/><circle cx="16.5" cy="7.5" r=".5"/>',
  },
  {
    label: 'AI Explain',
    anchor: FeatureSection.Ai,
    group: 'Tools',
    ids: ['toolbox'],
    icon: '<path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"/>',
  },
];

export const includesModule = (planModules: readonly string[], m: SiteModule) =>
  m.ids.every((id) => planModules.includes(id));

/** Modules a plan adds over the plan below it (all of them for the first plan). */
export const modulesAddedBy = (
  plan: { modules: string[] },
  lower: { modules: string[] } | undefined
) =>
  MODULES.filter(
    (m) => includesModule(plan.modules, m) && !(lower && includesModule(lower.modules, m))
  );

/** True when the plan unlocks every module the site names. */
export const unlocksEverything = (planModules: readonly string[]) =>
  MODULES.every((m) => includesModule(planModules, m));

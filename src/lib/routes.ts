/**
 * Every page of the site, and every section a link can jump to. Link only through these: a page
 * or section id that changes here changes everywhere, and a link to one that doesn't exist does
 * not compile. A section's id on the page comes from the same enum as the links to it.
 */
export enum Routes {
  Home = '/',
  Features = '/features',
  Pricing = '/pricing',
  Docs = '/docs',
  Login = '/login',
  /** Where the sign-in email's link lands. */
  LoginEmail = '/login/email',
  Account = '/account',
  Admin = '/admin',
  /** Opened by the Mac app to sign it in. */
  Connect = '/connect',
  Privacy = '/privacy',
  Terms = '/terms',
}

/** Sections of the home page. */
export enum HomeSection {
  Download = 'download',
  Features = 'features',
  Servers = 'servers',
  Databases = 'databases',
  Resources = 'resources',
}

/** Sections of /features: the five groups, then one per module. */
export enum FeatureSection {
  // Groups
  Local = 'local',
  CloudGroup = 'cloudgrp',
  MacGroup = 'macgrp',
  ToolsGroup = 'toolsgrp',
  MenuBar = 'menubar',
  // Local development
  Services = 'services',
  Ports = 'ports',
  Docker = 'docker',
  Databases = 'databases',
  Kafka = 'kafka',
  Projects = 'projects',
  Releases = 'releases',
  // Servers and cloud
  Servers = 'servers',
  Tunnels = 'tunnels',
  Backups = 'backups',
  Cloud = 'cloud',
  Domains = 'domains',
  // Your Mac
  Doctor = 'doctor',
  Storage = 'storage',
  Memory = 'memory',
  Network = 'network',
  Devices = 'devices',
  // Tools
  Terminal = 'terminal',
  Claude = 'claude',
  Toolbox = 'toolbox',
  Secrets = 'secrets',
  Ai = 'ai',
  // Menu bar
  Shortcuts = 'shortcuts',
}

/** Sections of /docs. */
export enum DocsSection {
  Install = 'install',
  Licence = 'licence',
  Modules = 'modules',
  Servers = 'servers',
  Databases = 'databases',
  Shortcuts = 'shortcuts',
  Account = 'account',
  Support = 'support',
}

/** Sections of /account. */
export enum AccountSection {
  Overview = 'overview',
  Macs = 'macs',
  Billing = 'billing',
  Licence = 'licence',
}

/** Targets on every page. */
export enum PageSection {
  /** The page's content, after the header: where "Skip to content" goes. */
  Main = 'main',
}

interface SectionsOf {
  [Routes.Home]: HomeSection;
  [Routes.Features]: FeatureSection;
  [Routes.Docs]: DocsSection;
  [Routes.Account]: AccountSection;
}

/** A section of another page: `routeTo(Routes.Features, FeatureSection.Servers)` is `/features#servers`. */
export function routeTo<R extends keyof SectionsOf>(route: R, section: SectionsOf[R]): string {
  return `${route}#${section}`;
}

/** A section of the page the link is on: `#servers`. */
export function sectionHref(section: string): string {
  return `#${section}`;
}

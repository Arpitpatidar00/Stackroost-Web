/** Same origin as the production site (functions/api), so the session cookie is first-party. */
const DEFAULT_API_URL =
  process.env.NODE_ENV === 'production'
    ? 'https://stackroost.dpdns.org/api'
    : 'http://localhost:4000';

function downloadDefault(): string {
  const api = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/$/, '');
  return api.endsWith('/api')
    ? `${api}/download/macos`
    : 'https://github.com/Arpitpatidar00/Stackroost/releases/latest';
}

function siteDefault(): string {
  const api = (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/$/, '');
  return api.endsWith('/api') ? api.slice(0, -'/api'.length) : 'https://stackroost.dpdns.org';
}

/** Build-time configuration (NEXT_PUBLIC_* in .env or CI). Unset or empty values fall back or are hidden, never invented. */
export const config = {
  apiUrl: (process.env.NEXT_PUBLIC_API_URL || DEFAULT_API_URL).replace(/\/$/, ''),
  /** This site's origin: the API URL without its /api suffix, else production. */
  siteUrl: siteDefault(),
  /**
   * Download button. Through the site's own /api, /download/macos redirects to the latest
   * release's .dmg (worker/download.ts); without it (plain `next dev`), the releases page.
   * NEXT_PUBLIC_DOWNLOAD_URL overrides both, e.g. with a fixed .dmg URL.
   */
  downloadUrl: process.env.NEXT_PUBLIC_DOWNLOAD_URL || downloadDefault(),
  /** The app's public source repository. */
  repoUrl: process.env.NEXT_PUBLIC_REPO_URL || 'https://github.com/Arpitpatidar00/Stackroost',
  company: process.env.NEXT_PUBLIC_COMPANY_NAME || 'Stackroost',
  /** Where support email goes (footer, home page, docs). */
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'stackroost.app@gmail.com',
  /** Support reply time in working days; the promise is omitted when unset. */
  supportDays: process.env.NEXT_PUBLIC_SUPPORT_DAYS ?? '',
  /** Size of the .dmg in MB; omitted when unset. */
  dmgSizeMb: process.env.NEXT_PUBLIC_DMG_SIZE_MB ?? '',
  /** The current build is arm64-only; set "Apple silicon and Intel" once a universal build ships. */
  supportedMacs: process.env.NEXT_PUBLIC_SUPPORTED_MACS || 'Apple silicon',
  /** Latest app version, e.g. "0.2.0"; omitted when unset. */
  appVersion: process.env.NEXT_PUBLIC_APP_VERSION ?? '',
};

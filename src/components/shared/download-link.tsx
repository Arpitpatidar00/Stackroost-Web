import type { AnchorHTMLAttributes } from 'react';
import { config } from '@/lib/config';

/**
 * The Download link. `config.downloadUrl` is the site's /api/download/macos, which redirects to
 * the latest release's .dmg (worker/download.ts). Works with `<Button asChild>`.
 */
export function DownloadLink(props: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'>) {
  return <a {...props} href={config.downloadUrl} />;
}

import { config } from '@/lib/config';

/** "Apple silicon · 48 MB": the supported Macs, and the download size when it is configured. */
export const macsLine = `${config.supportedMacs}${config.dmgSizeMb ? ` · ${config.dmgSizeMb} MB` : ''}`;

/** The support promise, with a reply time only when one is configured. */
export const supportLine = config.supportDays
  ? `A person replies within ${config.supportDays} working days.`
  : 'A person replies.';

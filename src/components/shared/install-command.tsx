'use client';

import { useState } from 'react';
import { config } from '@/lib/config';
import { cn } from '@/lib/utils';
import { ICONS, Icon } from '@/components/shared/icon';

/**
 * The one-line Terminal install (public/install.sh). curl leaves no quarantine flag on what it
 * downloads, so the app opens without the "Apple could not verify" prompt a browser download gets
 * while the app isn't notarized.
 */
export const installCommand = `curl -fsSL ${config.siteUrl}/install.sh | sh`;

export function InstallCommand({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(installCommand).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => setCopied(false)
    );
  return (
    <div
      className={cn(
        'flex max-w-full items-center gap-2 rounded-full border border-white/12 bg-white/4 py-1 pr-1 pl-4 text-left',
        className
      )}
    >
      <code className="min-w-0 truncate font-mono text-[13px] text-foreground select-all">
        {installCommand}
      </code>
      <button
        type="button"
        aria-label="Copy install command"
        onClick={() => void copy()}
        className="inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3.5 text-[13px] font-medium text-foreground transition-colors hover:border-white/20 hover:bg-white/16"
      >
        {copied && <Icon svg={ICONS.check} size={14} className="text-success" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

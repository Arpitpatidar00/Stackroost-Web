'use client';

import { useState } from 'react';
import { ICONS, Icon } from '@/components/shared/icon';

const keyButton =
  'ml-auto inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-4 text-[13px] font-medium text-foreground transition-colors hover:border-white/20 hover:bg-white/16';

/** The stored key's preview, with a way to replace the key. */
export function KeyPreview({ preview, onReplace }: { preview: string; onReplace: () => void }) {
  return (
    <div className="flex min-h-[54px] items-center gap-2.5 rounded-[18px] border border-white/12 bg-white/4 pr-2 pl-[18px]">
      <span className="min-w-0 truncate font-mono text-[length:clamp(13px,3.6vw,15px)] tracking-[0.04em]">
        {preview}
      </span>
      <button type="button" className={keyButton} onClick={onReplace}>
        Replace
      </button>
    </div>
  );
}

/** A freshly issued key, shown once, with a copy button. */
export function KeyReveal({ licenseKey }: { licenseKey: string }) {
  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard.writeText(licenseKey).then(
      () => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      },
      () => setCopied(false)
    );
  return (
    <div className="flex min-h-[54px] items-center gap-2.5 rounded-[18px] border border-ember/80 bg-ember/8 py-1.5 pr-2 pl-[18px]">
      <span className="font-mono text-[15px] tracking-[0.04em] [overflow-wrap:anywhere] select-all">
        {licenseKey}
      </span>
      <button
        type="button"
        aria-label="Copy licence key"
        className={keyButton}
        onClick={() => void copy()}
      >
        {copied && <Icon svg={ICONS.check} size={14} className="text-success" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

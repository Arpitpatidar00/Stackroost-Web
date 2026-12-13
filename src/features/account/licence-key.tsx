'use client';

import { useState } from 'react';

const keyButton =
  'ml-auto h-9 shrink-0 cursor-pointer rounded-full border-none bg-white/10 px-4 text-[13px] text-foreground';

/** The stored key's preview, with a way to replace the key. */
export function KeyPreview({ preview, onReplace }: { preview: string; onReplace: () => void }) {
  return (
    <div className="flex min-h-[52px] items-center gap-2.5 rounded-[16px] border border-white/14 bg-white/4 pr-2 pl-[18px]">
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
    <div className="flex min-h-[52px] items-center gap-2.5 rounded-[16px] border border-ember bg-white/4 py-1.5 pr-2 pl-[18px]">
      <span className="font-mono text-[15px] tracking-[0.04em] [overflow-wrap:anywhere] select-all">
        {licenseKey}
      </span>
      <button
        type="button"
        aria-label="Copy licence key"
        className={keyButton}
        onClick={() => void copy()}
      >
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

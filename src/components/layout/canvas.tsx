import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** The design's page canvas: warm ember glow top-right; the home page adds a cool glow left. */
export function Canvas({ home, children }: { home: boolean; children: ReactNode }) {
  return (
    <div
      className={cn(
        'min-h-screen font-sans text-foreground',
        home ? 'bg-canvas-home' : 'bg-canvas'
      )}
    >
      {children}
    </div>
  );
}

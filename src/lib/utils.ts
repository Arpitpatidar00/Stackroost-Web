import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind-merge, told about the design tokens globals.css adds (`rounded-card`, `shadow-panel`).
 * A font size no longer cancels an earlier `leading-*`: in Tailwind v4 an explicit line height
 * always wins, and the components size text with `text-[Npx]`, which sets no line height.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['card'],
      shadow: ['panel'],
    },
  },
  override: {
    conflictingClassGroups: {
      'font-size': [],
    },
  },
});

/** Joins class names, letting later Tailwind utilities override earlier ones (shadcn's `cn`). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

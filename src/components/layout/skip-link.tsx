import { PageSection, sectionHref } from '@/lib/routes';

/** Hidden until focused: jumps past the header to `#main`. */
export function SkipLink() {
  return (
    <a
      href={sectionHref(PageSection.Main)}
      className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-100 focus:rounded-full focus:bg-cream focus:px-4 focus:py-2.5 focus:text-ink"
    >
      Skip to content
    </a>
  );
}

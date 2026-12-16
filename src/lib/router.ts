/** Scrolls to the current URL's `#hash` target (and strips the hash from the URL), or back to the top when none. */
export function scrollToHash(): (() => void) | undefined {
  if (typeof window === 'undefined') return;
  const rawHash = window.location.hash;
  const id = rawHash ? decodeURIComponent(rawHash.slice(1)) : '';
  const target = id ? document.getElementById(id) : null;
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
  // Defer hash stripping + scrolling so React StrictMode cleanup cancels the first pass cleanly.
  const raf = requestAnimationFrame(() => {
    if (rawHash && target) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }
    if (target) target.scrollIntoView({ behavior, block: 'start' });
    else if (!id) window.scrollTo(0, 0);
  });
  return () => cancelAnimationFrame(raf);
}

/** Scrolls to the current URL's `#hash` target (and strips the hash from the URL), or back to the top when none. */
export function scrollToHash() {
  if (typeof window === 'undefined') return;
  const rawHash = window.location.hash;
  const id = rawHash ? decodeURIComponent(rawHash.slice(1)) : '';
  const target = id ? document.getElementById(id) : null;
  if (rawHash && target) {
    window.history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ? 'auto'
    : 'smooth';
  requestAnimationFrame(() => {
    if (target) target.scrollIntoView({ behavior, block: 'start' });
    else if (!id) window.scrollTo(0, 0);
  });
}

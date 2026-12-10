/** Scrolls to the current URL's `#hash` target, or back to the top when none. */
export function scrollToHash() {
  if (typeof window === 'undefined') return;
  requestAnimationFrame(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    const target = id ? document.getElementById(id) : null;
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    else window.scrollTo(0, 0);
  });
}

/** Returns the same-origin path (`pathname + search + hash`) for an intercepted link click, or null. */
export function sameOriginHref(e: MouseEvent): string | null {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return null;
  const a = (e.target as Element).closest('a');
  if (!a || a.target || a.hasAttribute('download')) return null;
  const url = new URL(a.href, window.location.href);
  if (url.origin !== window.location.origin) return null;
  return url.pathname + url.search + url.hash;
}

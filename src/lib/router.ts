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

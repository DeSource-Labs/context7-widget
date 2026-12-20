// Firefox iOS resizes even svh/lvh with its toolbars (mozilla-mobile/firefox-ios#11574).
// Its default iPad UA is identical to Safari's, so those iPads need a behavior probe.
// Run in head after the viewport meta tag. Attach the probe after parsing so it
// cannot disturb Nuxt's server-rendered teleports at the start of body.
// The cover height uses the physical screen bound because Firefox cannot report
// a stable large viewport. Only backdrop media uses that bound, never page layout.
export const firefoxViewportBootstrap = String.raw`(() => {
  const ua = navigator.userAgent;
  let active = /FxiOS\//.test(ua);
  const ambiguous = /Macintosh|iPad/.test(ua) && navigator.maxTouchPoints > 1 && !/(CriOS|EdgiOS|OPiOS|Brave)\//.test(ua);
  if (!active && !ambiguous) return;
  const key = 'firefox-viewport-bug';
  try { active ||= sessionStorage.getItem(key) === ua; } catch {}
  const root = document.documentElement;
  let width = innerWidth;
  let height = innerHeight;
  let scroll = scrollY;
  let settling = 0;
  let probe;
  function freeze() {
    const landscape = typeof window.orientation === 'number' ? Math.abs(window.orientation) === 90 : innerWidth > innerHeight;
    const cover = Math.max(height, landscape ? Math.min(screen.width, screen.height) : Math.max(screen.width, screen.height));
    root.style.setProperty('--vh-100', height + 'px');
    root.style.setProperty('--vh', height / 100 + 'px');
    root.style.setProperty('--vh-cover', cover + 'px');
  }
  function settle() {
    clearTimeout(settling);
    settling = setTimeout(() => {
      width = innerWidth;
      height = active ? innerHeight : probe.getBoundingClientRect().height;
      scroll = scrollY;
      if (active) freeze();
      settling = 0;
    }, 250);
  }
  function resize() {
    if (width === innerWidth) return;
    width = innerWidth;
    height = active ? innerHeight : probe.getBoundingClientRect().height;
    scroll = scrollY;
    if (active) freeze();
    settle();
  }
  function observe() {
    probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;inset:0 auto auto 0;width:0;height:100svh;padding:0;border:0;contain:strict';
    document.body.append(probe);
    width = innerWidth;
    height = probe.getBoundingClientRect().height || innerHeight;
    scroll = scrollY;
    const observer = new ResizeObserver(([entry]) => {
      resize();
      if (settling || Math.abs(entry.contentRect.height - height) < 1 || Math.abs(scrollY - scroll) < 1) return;
      const focused = document.activeElement;
      if (focused && (focused.matches('input,textarea,select') || focused.isContentEditable)) return;
      active = true;
      freeze();
      observer.disconnect();
      probe.remove();
      try { sessionStorage.setItem(key, ua); } catch {}
    });
    observer.observe(probe);
    listen();
  }
  function listen() {
    addEventListener('resize', resize, { passive: true });
    addEventListener('orientationchange', settle, { passive: true });
  }
  if (active) {
    freeze();
    listen();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', observe, { once: true });
  } else {
    observe();
  }
})();`.replace(/\n\s*/g, '');

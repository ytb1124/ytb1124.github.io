import { PORTFOLIO_ACTIVE_IDLE_MS, PORTFOLIO_ACTIVE_VIEW_LIMIT_MS } from '../../lib/portfolio-visits';

type Snapshot = { viewKey: string; activeMs: number; scrollDepth: number };

export function observePageEngagement(send: (snapshot: Snapshot) => void) {
  const viewKey = crypto.randomUUID();
  const isForeground = () => document.visibilityState === 'visible' && document.hasFocus();
  let foreground = isForeground();
  let lastSample = performance.now();
  let lastInteraction = lastSample;
  let activeMs = 0;
  let scrollDepth = 0;
  let lastSentMs = 0;
  let lastSentDepth = 0;

  function sample() {
    const now = performance.now();
    if (foreground) activeMs += Math.max(0, Math.min(now, lastInteraction + PORTFOLIO_ACTIVE_IDLE_MS) - lastSample);
    lastSample = now;
  }

  function measureScroll() {
    const root = document.scrollingElement;
    if (!root) return;
    const distance = root.scrollHeight - root.clientHeight;
    if (distance > 0) scrollDepth = Math.max(scrollDepth, Math.min(100, Math.round(100 * root.scrollTop / distance)));
  }

  function flush() {
    sample();
    const ms = Math.min(PORTFOLIO_ACTIVE_VIEW_LIMIT_MS, Math.floor(activeMs));
    if (ms === lastSentMs && scrollDepth === lastSentDepth) return;
    lastSentMs = ms;
    lastSentDepth = scrollDepth;
    send({ viewKey, activeMs: ms, scrollDepth });
  }

  function interact(event: Event) {
    if (!foreground || !event.isTrusted) return;
    sample();
    lastInteraction = lastSample;
    if (event.type === 'scroll') measureScroll();
  }

  function updateForeground() {
    if (foreground === isForeground()) return;
    sample();
    foreground = isForeground();
    if (foreground) {
      lastInteraction = lastSample;
      measureScroll();
    } else {
      flush();
    }
  }

  function hide() {
    flush();
    foreground = false;
  }

  measureScroll();
  const heartbeat = window.setInterval(flush, 10_000);
  document.addEventListener('visibilitychange', updateForeground);
  window.addEventListener('focus', updateForeground);
  window.addEventListener('blur', updateForeground);
  window.addEventListener('pageshow', updateForeground);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pointerdown', interact, { passive: true });
  window.addEventListener('keydown', interact);
  window.addEventListener('scroll', interact, { passive: true });
  return () => {
    hide();
    window.clearInterval(heartbeat);
    document.removeEventListener('visibilitychange', updateForeground);
    window.removeEventListener('focus', updateForeground);
    window.removeEventListener('blur', updateForeground);
    window.removeEventListener('pageshow', updateForeground);
    window.removeEventListener('pagehide', hide);
    window.removeEventListener('pointerdown', interact);
    window.removeEventListener('keydown', interact);
    window.removeEventListener('scroll', interact);
  };
}

'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { isSchool, isPortfolioShare, isVisitSource, portfolioRef, visitSourceFromRef, PORTFOLIO_API } from '../../lib/portfolio-visits';

const storageKey = 'taebin-school-visit';
const idleTime = 30 * 60 * 1000;

type Session = {
  key: string;
  entryPath: string;
  ref: string | null;
  startedAt: number;
  lastAt: number;
  number: number;
};

function readVisit() {
  try {
    const value = sessionStorage.getItem(storageKey);
    if (!value) return null;
    const session = JSON.parse(value) as Session & { school?: string };
    if (!session.entryPath && isSchool(session.school)) session.entryPath = `/${session.school}`;
    return session.entryPath ? session : null;
  } catch {
    return null;
  }
}

function sendVisit(session: Session, kind: 'visit' | 'page' | 'click', path: string, label = '', target = '') {
  const at = Date.now();
  session.lastAt = at;
  session.number += 1;
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(session));
  } catch { /* The in-memory session still works on the current page. */ }

  const { key, entryPath, ref, startedAt, number } = session;
  const body = JSON.stringify({ key, entryPath, ref, startedAt, number, at, kind, path, label, target });
  void fetch(`${PORTFOLIO_API}/portfolio-event`, {
    method: 'POST',
    body,
    keepalive: true,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  }).catch(() => {});
}

function linkTarget(link: HTMLAnchorElement) {
  const url = new URL(link.href);
  if (url.protocol === 'mailto:') return 'mailto:';
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
  if (url.origin === location.origin) return url.pathname + url.hash;
  return url.hostname + url.pathname;
}

// Static redirects and new tabs cannot rely on this tab's session storage.
function carryShareTag(link: HTMLAnchorElement, event: MouseEvent, visit: Session) {
  const entry = visit.entryPath.slice(1);
  const source = isVisitSource(entry) ? entry : visitSourceFromRef(visit.ref);
  if (!isPortfolioShare(source)) return false;

  const url = new URL(link.href);
  if (url.origin !== location.origin || link.hasAttribute('download')) return false;

  const redirect = url.pathname.startsWith('/go/');
  const newTab = link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1;
  if (!redirect && !newTab) return false;
  if (url.searchParams.has('ref')) return redirect && url.searchParams.get('ref') === source;

  const original = link.getAttribute('href');
  url.searchParams.set('ref', source);
  link.href = url.href;
  window.setTimeout(() => {
    if (link.href === url.href && original !== null) link.setAttribute('href', original);
  }, 0);
  return redirect;
}

export function PortfolioVisitTracker() {
  const pathname = usePathname();
  const searchRef = useSearchParams()?.get('ref');
  const visitRef = useRef<Session | null>(null);
  const lastPage = useRef('');

  useEffect(() => {
    const path = (pathname || location.pathname).replace(/\/+$/, '') || '/';
    if (path === '/admin' || path.startsWith('/admin/')) return;

    const ref = portfolioRef(new URLSearchParams(location.search).get('ref'));
    const isEntryPath = isVisitSource(path.slice(1));
    const pageKey = ref ? `${path}?ref=${ref}` : path;
    const openVisit = () => {
      const now = Date.now();
      const active = readVisit() ?? visitRef.current;
      if (active && now - active.lastAt < idleTime &&
        (!isEntryPath || active.entryPath === path) &&
        (!ref || active.ref === ref)
      ) {
        visitRef.current = active;
        return active;
      }
      if (!isEntryPath && !ref) return null;
      const session = { key: crypto.randomUUID(), entryPath: path, ref, startedAt: now, lastAt: now, number: 0 };
      visitRef.current = session;
      lastPage.current = pageKey;
      sendVisit(session, 'visit', path);
      return session;
    };

    function recordPage() {
      if (document.visibilityState !== 'visible' || lastPage.current === pageKey) return;
      const visit = openVisit();
      if (!visit || lastPage.current === pageKey) return;
      if (!isEntryPath) {
        const heading = document.querySelector('main h1, main h2')?.textContent || document.title;
        sendVisit(visit, 'page', path, heading.replace(/\s+/g, ' ').trim().slice(0, 160));
      }
      lastPage.current = pageKey;
    }

    function recordClick(event: MouseEvent) {
      if (!event.isTrusted || (event.type === 'auxclick' && event.button !== 1) || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>('a[href], button, summary');
      if (!control || control.closest('form') || (control instanceof HTMLButtonElement && control.disabled)) return;
      const target = control instanceof HTMLAnchorElement ? linkTarget(control) : '';
      const linkText = control.textContent?.replace(/\s*[↗→↑↓]+\s*$/, '').trim();
      const label = target === 'mailto:' ? 'Email' : control.getAttribute('aria-label') || linkText || target;
      if (!label) return;
      const heading = control.closest('article')?.querySelector('h2, h3')?.textContent?.trim();
      const description = heading && !label.includes(heading) ? `${heading} · ${label}` : label;
      const visit = openVisit();
      if (!visit) return;
      if (control instanceof HTMLAnchorElement && carryShareTag(control, event, visit)) return;
      sendVisit(visit, 'click', path, description.replace(/\s+/g, ' ').slice(0, 160), target.slice(0, 400));
    }

    recordPage();
    document.addEventListener('visibilitychange', recordPage);
    window.addEventListener('pageshow', recordPage);
    document.addEventListener('click', recordClick, true);
    document.addEventListener('auxclick', recordClick, true);
    return () => {
      document.removeEventListener('visibilitychange', recordPage);
      window.removeEventListener('pageshow', recordPage);
      document.removeEventListener('click', recordClick, true);
      document.removeEventListener('auxclick', recordClick, true);
    };
  }, [pathname, searchRef]);

  return null;
}

'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { isSchool, portfolioRef, PORTFOLIO_API } from '../../lib/portfolio-visits';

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

export function PortfolioVisitTracker() {
  const pathname = usePathname();
  const searchRef = useSearchParams()?.get('ref');
  const visitRef = useRef<Session | null>(null);
  const lastPage = useRef('');

  useEffect(() => {
    const path = (pathname || location.pathname).replace(/\/+$/, '') || '/';
    if (path === '/admin' || path.startsWith('/admin/')) return;

    const ref = portfolioRef(new URLSearchParams(location.search).get('ref'));
    const isSchoolPath = isSchool(path.slice(1));
    const pageKey = ref ? `${path}?ref=${ref}` : path;
    const openVisit = () => {
      const now = Date.now();
      const active = readVisit() ?? visitRef.current;
      if (active && now - active.lastAt < idleTime &&
        (!isSchoolPath || active.entryPath === path) &&
        (!ref || active.ref === ref)
      ) {
        visitRef.current = active;
        return active;
      }
      if (!isSchoolPath && !ref) return null;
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
      if (!isSchoolPath) {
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
      if (visit) sendVisit(visit, 'click', path, description.replace(/\s+/g, ' ').slice(0, 160), target.slice(0, 400));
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

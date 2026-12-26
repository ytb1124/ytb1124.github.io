'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import goLinks from '../../content/go-links.json';
import { isSchool, isPortfolioShare, isVisitSource, portfolioRef, visitReferrer, visitSourceFromRef, PORTFOLIO_API } from '../../lib/portfolio-visits';
import { observePageEngagement } from './portfolio-page-engagement';

const storageKey = 'taebin-school-visit';
const landingKey = 'taebin-landing-site';
const idleTime = 30 * 60 * 1000;

type Session = {
  key: string;
  entryPath: string;
  ref: string | null;
  referrerSite?: string | null;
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

/** The other site that led to this tab, kept because later pages no longer know it. */
function landingSite() {
  const { site } = visitReferrer(document.referrer, location.origin);
  try {
    const saved = sessionStorage.getItem(landingKey);
    if (saved !== null) return saved || null;
    sessionStorage.setItem(landingKey, site ?? '');
  } catch { /* The current page's referrer is still usable. */ }
  return site;
}

function cleanLabel(label: string) {
  return label.replace(/\s+/g, ' ').trim().slice(0, 160);
}

function pageTitle() {
  const heading = document.querySelector<HTMLElement>('main h1') ?? document.querySelector<HTMLElement>('main h2');
  return cleanLabel(heading?.innerText || document.title);
}

function postPortfolioEvent(event: object) {
  void fetch(`${PORTFOLIO_API}/portfolio-event`, {
    method: 'POST',
    body: JSON.stringify(event),
    keepalive: true,
    credentials: 'omit',
    referrerPolicy: 'no-referrer',
  }).catch(() => {});
}

function sendVisit(session: Session, kind: 'visit' | 'page' | 'click', path: string, label = '', target = '', title: string | null = null) {
  const at = Date.now();
  session.lastAt = at;
  session.number += 1;
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(session));
  } catch { /* The in-memory session still works on the current page. */ }

  const { key, entryPath, ref, referrerSite, startedAt, number } = session;
  postPortfolioEvent({
    key, entryPath, ref, referrerSite, startedAt, number, at, kind, path,
    label: cleanLabel(label), target: target.slice(0, 400), pageTitle: title,
  });
}

function linkTarget(link: HTMLAnchorElement) {
  const url = new URL(link.href);
  if (url.protocol === 'mailto:') return 'mailto:';
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return '';
  if (url.origin === location.origin) return url.pathname + url.hash;
  return url.hostname + url.pathname;
}

function useLinkForNavigation(link: HTMLAnchorElement, url: URL) {
  const original = link.getAttribute('href');
  link.href = url.href;
  window.setTimeout(() => {
    if (link.href === url.href && original !== null) link.setAttribute('href', original);
  }, 0);
}

// Without a visit to attach to, the redirect page records the click on its own.
// Tell it which page the link was on and which site led here. The links use
// noreferrer, so the browser does not pass this along.
function prepareUntrackedLink(link: HTMLAnchorElement) {
  const url = new URL(link.href);
  if (url.origin !== location.origin || !url.pathname.startsWith('/go/')) return;
  url.searchParams.set('page', location.pathname);
  const site = landingSite();
  if (site) url.searchParams.set('via', site);
  useLinkForNavigation(link, url);
}

function prepareTrackedLink(link: HTMLAnchorElement, event: MouseEvent, visit: Session) {
  const url = new URL(link.href);
  if (url.origin !== location.origin || link.hasAttribute('download') || url.searchParams.has('ref')) return;

  // A portfolio click is already recorded in this visit. Standalone CV links
  // still go through the static redirect and record their own click.
  const slug = url.pathname.replace(/^\/go\/|\/$/g, '');
  if (url.pathname.startsWith('/go/') && Object.hasOwn(goLinks, slug)) {
    const destination = new URL(goLinks[slug as keyof typeof goLinks], location.origin);
    if (destination.origin === location.origin && url.hash) destination.hash = url.hash;
    useLinkForNavigation(link, destination);
    return;
  }

  const entry = visit.entryPath.slice(1);
  const source = isVisitSource(entry) ? entry : visitSourceFromRef(visit.ref);
  const newTab = link.target === '_blank' || event.ctrlKey || event.metaKey || event.shiftKey || event.button === 1;
  if (!isPortfolioShare(source) || !newTab || /\.[a-z0-9]+$/i.test(url.pathname)) return;
  url.searchParams.set('ref', source);
  useLinkForNavigation(link, url);
}

export function PortfolioVisitTracker() {
  const pathname = usePathname();
  const searchRef = useSearchParams()?.get('ref');
  const visitRef = useRef<Session | null>(null);
  const lastPage = useRef('');

  useEffect(() => {
    const path = (pathname || location.pathname).replace(/\/+$/, '') || '/';
    if (path === '/admin' || path.startsWith('/admin/')) return;

    const referrerSite = landingSite();
    const ref = portfolioRef(new URLSearchParams(location.search).get('ref'));
    const isEntryPath = isVisitSource(path.slice(1));
    const pageKey = ref ? `${path}?ref=${ref}` : path;
    let measuredVisitKey: string | undefined;
    let stopMeasuring: (() => void) | undefined;

    function measureVisit({ key, entryPath, ref, referrerSite, startedAt }: Session) {
      if (measuredVisitKey === key) return;
      stopMeasuring?.();
      measuredVisitKey = key;
      const title = pageTitle();
      stopMeasuring = observePageEngagement(snapshot => postPortfolioEvent({
        key, entryPath, ref, referrerSite, startedAt, at: Date.now(), path,
        kind: 'engagement', pageTitle: title, ...snapshot,
      }));
    }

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
      const session = { key: crypto.randomUUID(), entryPath: path, ref, referrerSite, startedAt: now, lastAt: now, number: 0 };
      visitRef.current = session;
      if (isEntryPath) lastPage.current = pageKey;
      sendVisit(session, 'visit', path);
      return session;
    };

    function recordPage() {
      if (document.visibilityState !== 'visible' || lastPage.current === pageKey) return;
      const visit = openVisit();
      if (!visit) return;
      measureVisit(visit);
      if (lastPage.current === pageKey) return;
      if (!isEntryPath) {
        sendVisit(visit, 'page', path, pageTitle());
      }
      lastPage.current = pageKey;
    }

    function recordClick(event: MouseEvent) {
      if (!event.isTrusted || (event.type === 'auxclick' && event.button !== 1) || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>('a[href], button, summary');
      if (!control || control.closest('form, .image-lightbox') || (control instanceof HTMLButtonElement && control.disabled)) return;
      const target = control instanceof HTMLAnchorElement ? linkTarget(control) : '';
      const linkText = control.querySelector<HTMLElement>('h2, h3')?.innerText || control.innerText;
      const label = target === 'mailto:' ? 'Email' : control.dataset.visitLabel || control.getAttribute('aria-label') ||
        linkText.replace(/\s*[↗→↑↓]+\s*$/, '').trim() || control.querySelector('img')?.alt || target;
      if (!label) return;
      const visit = openVisit();
      if (!visit) {
        if (control instanceof HTMLAnchorElement) prepareUntrackedLink(control);
        return;
      }
      measureVisit(visit);
      const title = pageTitle();
      const heading = control.closest<HTMLElement>('article')?.querySelector<HTMLElement>('h1, h2, h3')?.innerText.trim();
      const description = heading && heading !== title && !label.includes(heading) ? `${heading} · ${label}` : label;
      sendVisit(visit, 'click', path, description, target, title);
      if (control instanceof HTMLAnchorElement) prepareTrackedLink(control, event, visit);
    }

    recordPage();
    document.addEventListener('visibilitychange', recordPage);
    window.addEventListener('pageshow', recordPage);
    document.addEventListener('click', recordClick, true);
    document.addEventListener('auxclick', recordClick, true);
    return () => {
      stopMeasuring?.();
      document.removeEventListener('visibilitychange', recordPage);
      window.removeEventListener('pageshow', recordPage);
      document.removeEventListener('click', recordClick, true);
      document.removeEventListener('auxclick', recordClick, true);
    };
  }, [pathname, searchRef]);

  return null;
}

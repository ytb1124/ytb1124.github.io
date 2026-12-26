import schoolLinks from '../content/school-links.json';
import shareLinks from '../content/portfolio-share-links.json';

export const PORTFOLIO_API = 'https://admin-api.taebin.link';
export const PORTFOLIO_ACTIVE_IDLE_MS = 60_000;
export const PORTFOLIO_ACTIVE_VIEW_LIMIT_MS = 7_200_000;
export const VISITS_VISIBLE_SINCE = Date.parse('2026-12-13T00:51:02+09:00');
export const UNATTRIBUTED_SCHOOL_FILTER = 'unattributed';
export const schools = Object.fromEntries(schoolLinks.map(({ slug, name }) => [slug, name]));
export const portfolioEntrySlugs = [...Object.keys(schools), ...shareLinks];
export type VisitSource = (typeof schoolLinks)[number]['slug'] | (typeof shareLinks)[number];

export function isSchool(value: unknown): value is (typeof schoolLinks)[number]['slug'] {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(schools, value);
}

export function isPortfolioShare(value: unknown): value is (typeof shareLinks)[number] {
  return typeof value === 'string' && shareLinks.includes(value);
}

export function isVisitSource(value: unknown): value is VisitSource {
  return isSchool(value) || isPortfolioShare(value);
}

export function visitSourceName(source: VisitSource) {
  return isPortfolioShare(source) ? `/${source} 공유 링크` : schools[source] ?? source;
}

/** Browsers with this localStorage value set to `on` belong to the owner and are not recorded.
    scripts/prepare-go-links.mjs reads the same key. */
export const VISIT_EXCLUSION_KEY = 'taebin-exclude-visits';

export function isExcludedBrowser() {
  try {
    return localStorage.getItem(VISIT_EXCLUSION_KEY) === 'on';
  } catch {
    return false;
  }
}

/** A visit that came without a school, share or `?ref=` link. */
export function isGeneralVisit({ school, ref, entryPath }: Pick<Visit, 'school' | 'ref' | 'entryPath'>) {
  return !school && !ref && !entryPath?.startsWith('/go/');
}

export function portfolioRef(value: unknown) {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value) ? value : null;
}

/** Splits a referrer into another site's host or a page of this site. Query strings are dropped. */
export function visitReferrer(referrer: string, origin: string): { site: string | null; page: string | null } {
  try {
    const url = new URL(referrer);
    if (url.origin === origin) return { site: null, page: url.pathname };
    return { site: referrerSite(url.hostname), page: null };
  } catch {
    return { site: null, page: null };
  }
}

export function referrerSite(value: unknown) {
  return typeof value === 'string' && value.length <= 120 && /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(value) ? value.toLowerCase() : null;
}

export function visitSourceFromRef(ref: string | null): VisitSource | null {
  if (!ref) return null;
  const tag = ref.toLowerCase();
  if (isVisitSource(tag)) return tag;
  return schoolLinks.find(school => school.refs?.includes(tag))?.slug ?? null;
}

export type VisitAction = {
  number: number;
  kind: 'click' | 'page';
  at: number;
  path: string;
  label: string;
  target: string;
  pageTitle?: string | null;
};

export type PageEngagement = {
  path: string;
  pageTitle: string;
  activeMs: number;
  scrollDepth: number;
};

export type VisitOrigin = {
  referrerSite: string | null;
  referrerPage: string | null;
  network: string | null;
  automation: string | null;
};

export type Visit = VisitOrigin & {
  id: number;
  school: VisitSource | null;
  ref: string | null;
  entryPath: string | null;
  startedAt: number;
  country: string | null;
  region: string | null;
  actions: VisitAction[];
  engagement?: PageEngagement[];
};

export type SchoolLinkClicks = { target: string; label: string; clicks: number };

export type SchoolVisitSummary = {
  school: VisitSource | null;
  visits: number;
  clicks: number;
  cvClicks: number;
  latestAt: number;
  latestKind: 'visit' | VisitAction['kind'];
  latestLabel: string | null;
  latestCountry: string | null;
  latestRegion: string | null;
  links: SchoolLinkClicks[];
};

export type VisitPage = {
  visits: Visit[];
  nextBefore: number | null;
  schoolSummaries?: SchoolVisitSummary[];
};

export type LinkClick = Pick<VisitAction, 'number' | 'at' | 'path' | 'label' | 'target' | 'pageTitle'> &
  Pick<Visit, 'school' | 'country' | 'region' | keyof VisitOrigin> & { visitId: number };

export type LinkClickPage = { clicks: LinkClick[]; nextCursor: string | null };

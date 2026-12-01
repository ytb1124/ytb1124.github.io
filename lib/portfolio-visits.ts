import schoolLinks from '../content/school-links.json';

export const PORTFOLIO_API = 'https://admin-api.taebin.link';
export const schools = Object.fromEntries(schoolLinks.map(({ slug, name }) => [slug, name]));
export type School = (typeof schoolLinks)[number]['slug'];

export function isSchool(value: unknown): value is School {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(schools, value);
}

export function portfolioRef(value: unknown) {
  return typeof value === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(value) ? value : null;
}

export function schoolFromRef(ref: string | null): School | null {
  if (!ref) return null;
  const tag = ref.toLowerCase();
  if (isSchool(tag)) return tag;
  return schoolLinks.find(school => school.refs?.includes(tag))?.slug ?? null;
}

export type VisitAction = {
  number: number;
  kind: 'click' | 'page';
  at: number;
  path: string;
  label: string;
  target: string;
};

export type Visit = {
  id: number;
  school: School | null;
  ref: string | null;
  entryPath: string | null;
  startedAt: number;
  actions: VisitAction[];
};

export type VisitPage = { visits: Visit[]; nextBefore: number | null };

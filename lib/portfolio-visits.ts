import schoolLinks from '../content/school-links.json';

export const PORTFOLIO_API = 'https://admin-api.taebin.link';
export const schools = Object.fromEntries(schoolLinks.map(({ slug, name }) => [slug, name]));
export type School = (typeof schoolLinks)[number]['slug'];

export function isSchool(value: unknown): value is School {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(schools, value);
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
  school: School;
  startedAt: number;
  actions: VisitAction[];
};

export type VisitPage = { visits: Visit[]; nextBefore: number | null };

import schoolLinks from '../content/school-links.json';

export const PORTFOLIO_API = 'https://admin-api.taebin.link';
export const schools = schoolLinks;
export type School = keyof typeof schools;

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

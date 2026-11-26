import summariesDocument from '../../content/project-summaries.json';
import type { Locale } from './site';

export type ProjectSummary = {
  question: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  next?: string;
};

export const projectSummaries: Record<string, Record<Locale, ProjectSummary>> = summariesDocument;

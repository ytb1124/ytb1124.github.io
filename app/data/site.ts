import projectsDocument from '../../content/projects.json';
import siteDocument from '../../content/site.json';
import cvLinks from './generated-cv-links.json';

export type Locale = 'en' | 'ko';
export type MacDownload = { repository: string; assetSuffix: '.pkg' | '_aarch64.dmg' };
export type ProjectResource = {
  href: string;
  hrefKo?: string;
  label: Record<Locale, string>;
  localized?: boolean;
  alternateLanguage?: boolean;
  kind?: 'paper' | 'article';
  primary?: boolean;
  macDownload?: MacDownload;
};
export type Project = {
  slug: string;
  hidden?: boolean;
  year: string;
  category: string;
  title: string;
  titleKo?: string;
  summary?: { en: string; ko: string };
  catalogDescription?: Record<Locale, string>;
  description: string;
  question: string;
  image: string;
  imageKo?: string;
  gallery: string[];
  galleryPosition?: 'intro';
  galleryKo?: Record<string, string>;
  galleryCaptions?: Record<Locale, string>[];
  overviewFigure?: { src: string; width: number; height: number; takeaway?: Record<Locale, string>; caption: Record<Locale, string> };
  processSteps?: { heading: Record<Locale, string>; image: string }[];
  body: string[];
  video?: string;
  videoKo?: string;
  demo?: { src: string; poster: string; captions: Record<Locale, string>; description: Record<Locale, string> };
  reports?: { ko: string; en: string };
  resources?: ProjectResource[];
  repository?: string;
  sources?: { label: string; href: string }[];
  ongoing?: boolean;
  /** One-line outcome under the project on the home page. */
  homeResult?: Record<Locale, string>;
  highlights?: Record<Locale, string[]>;
  shortTitle?: Record<Locale, string>;
  progress?: { label: Record<Locale, string>; state: 'done' | 'in-progress' | 'planned'; detail: Record<Locale, string> }[];
  contribution?: Record<'problem' | 'design' | 'analysis' | 'tools', Record<Locale, string>>;
  status?: 'Listening study' | 'Measured study' | 'Working prototype' | 'Research concept' | 'Field experiment' | 'Technical experiment';
  plannedSubmission?: {
    venue: string;
    href: string;
    label: Record<Locale, string>;
    leadAuthor?: string;
    citation: string;
    projectNote: Record<Locale, string>;
  };
};

type SiteSectionDocument = Omit<(typeof siteDocument.sections)[number], 'projectSlugs'> & {
  projectSlugs: string[];
};

export type ExperienceData = {
  title: string;
  cvTitle?: string;
  cvDescription: string;
  entries: [string, string, string][];
  licenses: [string, string, string][];
  education: [string, string, string][];
  scholarships: [string, string, string][];
  awards: [string, string, string][];
};

type SiteSection = Omit<SiteSectionDocument, 'projectSlugs'> & { projects: Project[] };
type SiteData = Omit<typeof siteDocument, 'sections' | 'experience'> & {
  sections: SiteSection[];
  experience: ExperienceData;
};

export const allProjects = (projectsDocument as Project[]).filter(project => !project.hidden);

/** Shared card copy for the main catalog and the single-page portfolio. */
export function getProjectSummary(project: Project, locale: Locale) {
  return project.summary?.[locale] ?? (locale === 'en' ? project.description : undefined);
}

export function getProjectCardCopy(project: Project, locale: Locale) {
  const title = locale === 'ko' ? project.titleKo ?? project.title : project.title;
  const match = /^(.*?)\s*\((.+)\)$/.exec(title);
  return {
    title,
    description: project.catalogDescription?.[locale] ?? match?.[2] ?? getProjectSummary(project, locale),
  };
}

export function getProjectImage(project: Project, locale: Locale) {
  return locale === 'ko' ? project.imageKo ?? project.image : project.image;
}

export function getProjectResources(project: Project, locale: Locale = 'en'): ProjectResource[] {
  if (project.resources) return project.resources.map(resource => ({
    ...resource,
    href: resource.localized ? localizedPath(locale, resource.href) : (locale === 'ko' ? resource.hrefKo ?? resource.href : resource.href),
  }));
  return project.reports ? [
    { href: project.reports.ko, label: { en: 'Report (KO) ↗', ko: '한글 보고서 ↗' }, primary: locale === 'ko' },
    { href: project.reports.en, label: { en: 'Report (EN) ↗', ko: '영문 보고서 ↗' }, primary: locale === 'en' },
  ] : [];
}

export function projectStatusLabel(status: Project['status'], locale: Locale) {
  if (!status) return '';
  const ko = { 'Listening study': '청취 실험', 'Measured study': '측정·분석', 'Working prototype': '프로토타입', 'Research concept': '구상 단계', 'Field experiment': '현장 실험', 'Technical experiment': '기술 실험' };
  return locale === 'ko' ? ko[status] : status;
}

const sections = (siteDocument.sections as SiteSectionDocument[]).map(({ projectSlugs, ...section }) => ({
  ...section,
  projects: projectSlugs.map((slug) => allProjects.find((project) => project.slug === slug)).filter(Boolean) as Project[],
}));

export const site = {
  ...siteDocument,
  socials: { ...siteDocument.socials, ...cvLinks },
  sections,
} as unknown as SiteData;

export const catalogProjects = [...new Map(sections.flatMap(section => section.projects).map(project => [project.slug, project])).values()];

export function localizedPath(locale: Locale, path: string) {
  return locale === 'ko' ? `/ko${path === '/' ? '/' : path}` : path;
}

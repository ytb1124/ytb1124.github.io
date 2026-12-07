import { allProjects, getProjectResources, type Locale, site } from './site';

export const writingProjectSlug = 'corrective-impulse-response';

/** Writing entries share the same citations and original project resources. */
export function getSelectedWriting(locale: Locale) {
  const copy = site.pageContent[locale].experience;
  const project = allProjects.find(item => item.slug === writingProjectSlug);
  const resources = project ? getProjectResources(project, locale) : [];
  const paper = resources.find(resource => resource.kind === 'paper');
  const article = resources.find(resource => resource.kind === 'article');
  return [
    {
      id: 'conference-paper',
      kind: locale === 'ko' ? '학회 발표' : 'Conference paper',
      author: copy.writingAuthor,
      year: copy.paperYear,
      title: copy.paperTitle,
      venue: copy.paperVenue,
      citation: copy.paperCitation,
      award: copy.writingAward,
      lang: locale,
      href: paper?.href,
      documentLabel: locale === 'ko' ? '논문' : 'Paper',
      linkLabel: paper?.label[locale],
    },
    {
      id: 'magazine-article',
      kind: locale === 'ko' ? '매거진 기고' : 'Magazine article',
      author: copy.writingAuthor,
      year: copy.magazineYear,
      title: copy.magazineTitle.replace(/\s*↗$/, ''),
      venue: copy.magazineVenue,
      citation: copy.magazineCitation,
      lang: locale,
      href: article?.href,
      documentLabel: locale === 'ko' ? '기고문' : 'Article',
      linkLabel: article?.label[locale],
    },
  ].filter(item => project && item.title);
}

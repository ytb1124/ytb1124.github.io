import type { getSelectedWriting } from '../data/writing';
import { getProjectResources, type Locale, type Project } from '../data/site';

type Publication = ReturnType<typeof getSelectedWriting>[number];

function CitationLink({ href, label, title, lang }: { href: string; label: string; title: string; lang: Locale }) {
  return <> <span className="writing-resource">· <a href={href} lang={lang} aria-label={`${label} · ${title}`} target="_blank" rel="noopener noreferrer">{label}</a></span></>;
}

export function WritingCitation({ publication, showLink = true }: { publication: Publication; showLink?: boolean }) {
  const { author, year, title, venue, citation, lang, href, documentLabel } = publication;

  return <p className="writing-citation" lang={lang}>
    <strong>{author}</strong>{` (${year}). ${title}. `}
    {venue && <><cite>{venue}</cite>{', '}</>}{citation}
    {showLink && href && <CitationLink href={href} label={documentLabel} title={title} lang={lang}/>}
  </p>;
}

export function SubmissionCitation({ project, locale }: { project: Project; locale: Locale }) {
  const submission = project.plannedSubmission;
  if (!submission) return null;
  const paper = getProjectResources(project, locale).find(resource => resource.kind === 'paper');

  return <p className="writing-citation" lang="en">
    {submission.leadAuthor && <strong>{submission.leadAuthor}</strong>}{submission.citation}{' '}
    <cite>{submission.venue}</cite>.
    {paper && <CitationLink href={paper.href} label={locale === 'ko' ? '원고' : 'Paper'} title={locale === 'ko' ? project.titleKo ?? project.title : project.title} lang={locale}/>}
  </p>;
}

import type { getSelectedWriting } from '../data/writing';
import { getProjectResources, type Locale, type Project } from '../data/site';

type Publication = ReturnType<typeof getSelectedWriting>[number];

export function WritingCitation({ publication, linkTitle = true }: { publication: Publication; linkTitle?: boolean }) {
  const { author, year, title, citation, lang } = publication;

  return <p className="writing-citation" lang={lang}>
    <strong>{author}</strong>{` (${year}). `}
    {linkTitle && publication.href ? <a href={publication.href} target="_blank" rel="noopener noreferrer">{title}</a> : title}
    {`. ${citation}`}
  </p>;
}

export function SubmissionCitation({ project, locale }: { project: Project; locale: Locale }) {
  const submission = project.plannedSubmission;
  if (!submission) return null;
  const paper = getProjectResources(project, locale).find(resource => resource.kind === 'paper');

  return <p className="writing-citation" lang="en">
    {submission.citation}{' '}
    <cite><a href={submission.href} target="_blank" rel="noopener noreferrer">{submission.venue}</a></cite>.
    {paper && <> <a href={paper.href} lang={locale} target="_blank" rel="noopener noreferrer">{locale === 'ko' ? '원고 ↗' : 'Paper ↗'}</a></>}
  </p>;
}

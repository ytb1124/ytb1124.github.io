import { WritingCitation } from './writing-citation';
import { allProjects, Locale } from '../data/site';
import { getSelectedWriting } from '../data/writing';

/** Papers, presentations and articles, with the planned submission first. */
export function SelectedWriting({ locale, heading }: { locale: Locale; heading?: string }) {
  const submissions = allProjects.flatMap(project => project.plannedSubmission ? [project.plannedSubmission] : []);
  return <section id="selected-writing" className="writing-essential" aria-label={heading ? undefined : (locale === 'ko' ? '논문과 발표' : 'Publications')}>
    {heading && <h2>{heading}</h2>}
    {submissions.map(plannedSubmission => <article key={plannedSubmission.venue}><span className="writing-type">{plannedSubmission.label[locale]}</span><div><a href={plannedSubmission.href} target="_blank" rel="noopener noreferrer">{plannedSubmission.venue} ↗</a><p>{plannedSubmission.description[locale]}</p></div></article>)}
    {getSelectedWriting(locale).map(publication => {
      return <article key={publication.id}>
        <span className="writing-type">{publication.kind}</span>
        <div>
          <WritingCitation publication={publication} />
          {publication.award && <p className="writing-award">{publication.award}</p>}
        </div>
      </article>;
    })}
  </section>;
}

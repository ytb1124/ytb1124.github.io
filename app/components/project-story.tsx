import type { ReactNode } from 'react';
import type { ProjectSummary } from '../data/project-summaries';
import { localizedPath, type Locale } from '../data/site';

const stages = [
  { key: 'situation', en: 'Situation', ko: '상황' },
  { key: 'task', en: 'Task', ko: '과제' },
  { key: 'action', en: 'Action', ko: '행동' },
  { key: 'result', en: 'Result', ko: '결과' },
] as const;

export function ProjectStory({ summary, locale, media, next }: {
  summary?: ProjectSummary;
  locale: Locale;
  media?: ReactNode;
  /** What follows the project. It sits under the media on wide screens. */
  next?: ReactNode;
}) {
  if (!summary) return <>{media}{next}</>;
  const entries = stages.filter(stage => summary[stage.key]?.trim());
  if (!entries.length) return <>{media}{next}</>;
  const link = summary.situationLink;
  const situation = link && summary.situation.startsWith(link.label)
    ? <><a className="text-link" href={localizedPath(locale, link.href)}>{link.label}</a>{summary.situation.slice(link.label.length)}</>
    : summary.situation;
  const story = <section className="project-story" aria-labelledby="story-heading">
    <h2 id="story-heading">{locale === 'ko' ? '프로젝트 개요' : 'Project overview'}</h2>
    <dl>{entries.map(stage => <div key={stage.key}>
      <dt>{stage[locale]}</dt>
      <dd>{stage.key === 'situation' ? situation : summary[stage.key]}</dd>
    </div>)}</dl>
  </section>;

  return media ? <div className="project-overview">
    <div className="project-overview-media">{media}</div>
    {story}
    {next}
  </div> : <>{story}{next}</>;
}

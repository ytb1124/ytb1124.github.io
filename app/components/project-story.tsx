import type { ReactNode } from 'react';
import type { ProjectSummary } from '../data/project-summaries';
import type { Locale } from '../data/site';

const stages = [
  { key: 'situation', en: 'Situation', ko: '상황' },
  { key: 'task', en: 'Task', ko: '과제' },
  { key: 'action', en: 'Action', ko: '행동' },
  { key: 'result', en: 'Result', ko: '결과' },
] as const;

export function ProjectStory({ summary, locale, media }: {
  summary?: ProjectSummary;
  locale: Locale;
  media?: ReactNode;
}) {
  if (!summary) return media ?? null;
  const entries = stages.filter(stage => summary[stage.key]?.trim());
  if (!entries.length) return media ?? null;
  const story = <section className="project-story" aria-labelledby="story-heading">
    <h2 id="story-heading">{locale === 'ko' ? '프로젝트 개요' : 'Project overview'}</h2>
    <dl>{entries.map(stage => <div key={stage.key}>
      <dt>{stage[locale]}</dt>
      <dd>{summary[stage.key]}</dd>
    </div>)}</dl>
  </section>;

  return media ? <div className="project-overview">
    <div className="project-overview-media">{media}</div>
    {story}
  </div> : story;
}

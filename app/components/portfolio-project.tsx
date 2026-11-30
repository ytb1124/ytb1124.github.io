import { notFound } from 'next/navigation';
import { musicProduction, productionPath, type ProductionWork } from '../data/music-production';
import { allProjects, localizedPath, type Locale } from '../data/site';
import { PortfolioImage } from './portfolio-image';
import { ProjectDetail } from './project-detail';
import { ProjectStory } from './project-story';
import { PageShell, YoutubeEmbed } from './site';

const works = musicProduction.selectedProjects.projects;

const softwareSlugs = new Set(musicProduction.software.map(tool => tool.projectSlug).filter(Boolean));
const softwareProjects = allProjects.filter(project => softwareSlugs.has(project.slug));
const researchProjects = allProjects.filter(project => !softwareSlugs.has(project.slug));

export function projectPageParams() {
  return researchProjects.map(project => ({ slug: project.slug }));
}

export function musicPageParams() {
  return [...works.map(work => ({ slug: work.slug ?? work.id })), ...softwareProjects.map(project => ({ slug: project.slug }))];
}

type DetailProps = { slug: string; locale: Locale };

export function PortfolioProject({ slug, locale }: DetailProps) {
  const project = researchProjects.find(item => item.slug === slug);
  if (!project) notFound();
  return <ProjectDetail project={project} locale={locale}/>;
}

export function MusicProject({ slug, locale }: DetailProps) {
  const work = works.find(item => (item.slug ?? item.id) === slug);
  if (work) return <ProductionDetail work={work} locale={locale}/>;
  const project = softwareProjects.find(item => item.slug === slug);
  if (!project) notFound();
  return <ProjectDetail project={project} locale={locale} software/>;
}

function ProductionDetail({ work, locale }: { work: ProductionWork; locale: Locale }) {
  const ko = locale === 'ko';
  const title = ko ? work.titleKo ?? work.title : work.title;
  const paragraphs = work.body[locale];
  const story = {
    question: work.question[locale],
    situation: work.situation?.[locale] ?? '',
    task: work.question[locale],
    action: paragraphs.length > 1 ? paragraphs.slice(0, -1).join(' ') : paragraphs[0] ?? '',
    result: paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : '',
  };

  return <PageShell locale={locale} path={productionPath(work).replace(/\/$/, '')}>
    <article className={`project-detail detail-review locale-${locale}`}>
      <header className="detail-title">
        <a className="detail-back" href={localizedPath(locale, '/music-production/#production-projects')}>{ko ? '← 음악 제작' : '← Music production'}</a>
        <div className="detail-meta"><span>{work.year}</span><span>{work.category[locale]}</span></div>
        <h1>{title}</h1>
        <div className="report-links">
          {work.websiteUrl && <a href={work.websiteUrl} target="_blank" rel="noopener noreferrer">{ko ? 'MATRIX 사이트 방문' : 'Visit MATRIX'}</a>}
          {work.videoUrl && <a href={work.videoUrl} target="_blank" rel="noopener noreferrer">{work.videoLabel[locale].replace(/\s*→$/, '')}</a>}
          {work.reports && <a href={work.reports[locale]} target="_blank" rel="noopener noreferrer">{work.reportLabel?.[locale].replace(/\s*→$/, '')}</a>}
        </div>
      </header>
      <ProjectStory summary={story} locale={locale}/>
      {work.videoUrl && <section className="project-depth">
        <h2 className="always-visible-heading">{work.id === 'arirang-1926' ? (ko ? '영화' : 'Film') : (ko ? '공연 녹음' : 'Performance recording')}</h2>
        <YoutubeEmbed url={work.videoUrl} locale={locale}/>
      </section>}
      {work.gallery.length > 0 && <section className="project-depth">
        <h2 className="always-visible-heading">{work.websiteUrl ? (ko ? '서비스 화면' : 'Venue directory') : (ko ? '사진' : 'Photos')}</h2>
        <div className="detail-gallery">{work.gallery.map((src, i) => <figure className="gallery-frame" key={src}>
          <a href={src} target="_blank" rel="noopener noreferrer"><PortfolioImage src={src} width={1376} height={860} sizes="(max-width: 760px) 92vw, 1100px" alt={work.galleryCaption?.[locale] ?? `${title} (${i + 1})`}/></a>
          {work.galleryCaption && <figcaption>{work.galleryCaption[locale]}</figcaption>}
        </figure>)}</div>
      </section>}
      {work.sources.length > 0 && <section className="project-depth">
        <h2 className="always-visible-heading">{ko ? '원자료' : 'Source material'}</h2>
        <div className="report-links">{work.sources.map(source => <a href={source.href} target="_blank" rel="noopener noreferrer" key={source.href}>{ko ? source.labelKo ?? source.label : source.label}</a>)}</div>
      </section>}
    </article>
  </PageShell>;
}

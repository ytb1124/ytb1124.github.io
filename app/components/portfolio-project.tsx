import { notFound } from 'next/navigation';
import { musicProduction, productionPath, type ProductionWork } from '../data/music-production';
import { allProjects, localizedPath, type Locale } from '../data/site';
import { ProjectDetail } from './project-detail';
import { ProjectFigure, ProjectImageGrid, ProjectPhotoGallery } from './project-figures';
import { ProjectStory } from './project-story';
import { PageShell, YoutubeEmbed } from './site';
import './project-detail.css';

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
  const isArirang = work.id === 'arirang-1926';
  const isMatrix = work.id === 'matrix';
  const websiteUrl = ko ? work.websiteUrlKo ?? work.websiteUrl : work.websiteUrl;
  const headerReport = work.slug === 'live-immersive-audio' ? undefined : work.reports?.[locale];
  const title = ko ? work.titleKo ?? work.title : work.title;
  const paragraphs = work.body[locale];
  const story = {
    question: work.question[locale],
    situation: work.situation?.[locale] ?? '',
    task: work.question[locale],
    action: paragraphs.length > 1 ? paragraphs.slice(0, -1).join(' ') : paragraphs[0] ?? '',
    result: paragraphs.length > 1 ? paragraphs[paragraphs.length - 1] : '',
  };

  const images = work.gallery.map((file, index) => {
    const src = ko ? work.galleryKo?.[file] ?? file : file;
    const caption = work.galleryCaptions?.[index]?.[locale];
    const heading = work.galleryTitles?.[index]?.[locale];
    return { src, caption, heading, alt: caption ?? `${title} (${index + 1})` };
  });
  const featured = images[0];
  const toolkit = isMatrix ? images.at(-1) : undefined;
  const media = work.videoUrl ? <section>
    <h2>{work.videoTitle?.[locale] ?? (isArirang ? (ko ? '영화' : 'Film') : (ko ? '공연 영상' : 'Performance video'))}</h2>
    <YoutubeEmbed url={work.videoUrl} locale={locale}/>
  </section> : featured && !isMatrix ? <section className="project-lead-image">
    <h2>{ko ? '프로젝트 사진' : 'Project photo'}</h2>
    <ProjectFigure image={featured} sizes="(max-width: 819px) 94vw, (max-width: 1199px) 45vw, 560px" eager/>
  </section> : toolkit ? <section className="matrix-toolkit">
    <h2>{toolkit.heading}</h2>
    <ProjectFigure image={toolkit} sizes="(max-width: 819px) 94vw, (max-width: 1199px) 45vw, 560px"/>
  </section> : undefined;

  return <PageShell locale={locale} path={productionPath(work).replace(/\/$/, '')}>
    <article className={`project-detail detail-review locale-${locale}`}>
      <header className="detail-title">
        <div className="detail-heading-meta">
          <a className="detail-back" href={localizedPath(locale, '/music-production/#production-projects')}>{ko ? '← 음악 제작' : '← Music production'}</a>
          <div className="detail-meta"><span>{work.year}</span></div>
        </div>
        <h1>{title}</h1>
        <div className="detail-summary-row">
          <p className="detail-description">{work.description[locale]}</p>
          {(websiteUrl || headerReport) && <div className="detail-header-links">
            {websiteUrl && <a className="project-primary-link" href={websiteUrl} target="_blank" rel="noopener noreferrer">{ko ? 'MATRIX 열기 ↗' : 'Visit MATRIX ↗'}</a>}
            {headerReport && <a className="project-primary-link" href={headerReport} target="_blank" rel="noopener noreferrer">{work.reportLabel?.[locale].replace(/\s*→$/, '')}</a>}
          </div>}
        </div>
      </header>
      {isMatrix && <section className="matrix-gallery" aria-labelledby="matrix-gallery-title">
        <h2 id="matrix-gallery-title">{ko ? 'MATRIX로 공연 준비하기' : 'Planning a show with MATRIX'}</h2>
        <div className="project-image-grid">
          {images.slice(0, -1).map((image, index) => <div key={image.src}>
            <h3>{image.heading}</h3>
            <ProjectFigure image={image} sizes="(max-width: 760px) 94vw, (max-width: 1199px) 45vw, 560px" eager={index < 2}/>
          </div>)}
        </div>
      </section>}
      <ProjectStory summary={story} locale={locale} media={media}/>
      {work.videoUrl && images.length > 0 && <section className="project-depth production-detail-photos" aria-labelledby="production-detail-photos-title">
        <h2 id="production-detail-photos-title">{isArirang
          ? (ko ? '믹싱 현장' : 'Mixing session')
          : (ko ? '공연 현장과 스피커 배치' : 'Concert setup and speaker layout')}</h2>
        <ProjectImageGrid images={images} sizes="(max-width: 560px) calc(100vw - 40px), (max-width: 1200px) 46vw, 552px"/>
      </section>}
      {work.sources.length > 0 && <details className="detail-disclosure">
        <summary>{ko ? '원자료' : 'Source material'}</summary>
        <div className="report-links">{work.sources.map(source => <a href={source.href} target="_blank" rel="noopener noreferrer" key={source.href}>{ko ? source.labelKo ?? source.label : source.label}</a>)}</div>
      </details>}
      {!isMatrix && !work.videoUrl && <ProjectPhotoGallery images={images.slice(1)} locale={locale}/>}
    </article>
  </PageShell>;
}

import { PortfolioImage, imagePreview } from './portfolio-image';
import { PageShell } from './site';
import { getProjectImage, getProjectResources, localizedPath, projectStatusLabel, type Locale, type Project } from '../data/site';
import { musicProjectPath } from '../data/music-production';
import { koreanProjectBodies } from '../data/korean';
import { projectSummaries } from '../data/project-summaries';
import { getSelectedWriting, writingProjectSlug } from '../data/writing';
import { ProjectEvidence } from './project-evidence';
import { ProjectStory } from './project-story';
import { RoomListeningResults } from './room-listening-results';
import { RendererStudy } from './renderer-study';
import { WritingCitation } from './writing-citation';

const progressLabels = {
  done: { en: 'Completed', ko: '완료' },
  'in-progress': { en: 'In progress', ko: '진행 중' },
  planned: { en: 'Not started', ko: '진행 전' },
};

export function ProjectDetail({project,locale,software=false}:{project:Project;locale:Locale;software?:boolean}) {
  const ko = locale === 'ko';
  const isRendererStudy = project.slug === 'spatial-renderer-system-identification';
  const isListeningStudy = project.slug === 'room-correction-listening-study';
  const showVenueComparison = project.slug === 'corrective-impulse-response' && Boolean(project.imageKo);
  const title = ko ? project.titleKo ?? project.title : project.title;
  const body = ko ? koreanProjectBodies[project.slug] ?? project.body : project.body;
  const summary = projectSummaries[project.slug]?.[locale];
  const resources = getProjectResources(project, locale);
  const publications = project.slug === writingProjectSlug ? getSelectedWriting(locale) : [];
  const introGallery = project.galleryPosition === 'intro';
  const gallery = (project.gallery.length > 0 || showVenueComparison) && <section
    className={introGallery ? 'field-photos' : 'project-depth'}
    aria-label={introGallery ? (ko ? '측정 현장' : 'Measurement setup') : undefined}
    aria-labelledby={introGallery ? undefined : 'gallery-title'}
  >
    {!introGallery && <h2 className="always-visible-heading" id="gallery-title">{ko ? '사진과 화면' : 'Photos and screenshots'}</h2>}
    <div className="detail-gallery">{showVenueComparison && <div className="gallery-frame"><PortfolioImage src={getProjectImage(project,locale)} alt={ko ? '현재 홀과 목표 홀의 IR 비교: DIMA Concert Hall의 대중음악 밴드 공연장과 Sir Jack Lyons Concert Hall의 클래식 공연장' : 'Current and target IRs: DIMA Concert Hall, a live band venue, and Sir Jack Lyons Concert Hall, a classical concert venue'} width={1672} height={941} sizes="(max-width: 760px) 92vw, 1100px"/></div>}{project.gallery.map((image,i)=>{
      const src = ko ? project.galleryKo?.[image] ?? image : image;
      const caption = project.galleryCaptions?.[i]?.[locale];
      return caption ? <figure className={`gallery-frame ${isRendererStudy?'renderer-gallery-frame':'screenshot-frame'}`} key={src}>
        <a href={src} target="_blank" rel="noopener noreferrer" aria-label={ko ? `원본 확대: ${caption}` : `View full size: ${caption}`}><PortfolioImage src={src} alt={caption} width={1265} height={712}
              loading={introGallery ? 'eager' : 'lazy'}
              sizes={introGallery ? '(max-width: 760px) 62vw, 540px' : 'auto, (max-width: 760px) 92vw, 1100px'}/></a>
        <figcaption>{caption}</figcaption>
      </figure> : <div className="gallery-frame" key={src}><PortfolioImage src={src} alt={`${title} ${i+1}`} width={1800} height={1200} sizes="auto, (max-width: 760px) 92vw, 1100px"/></div>;
    })}</div>
  </section>;
  // The production tools keep their /music-production/ URLs but are listed on Projects.
  return <PageShell locale={locale} path={software ? musicProjectPath(project.slug) : `/projects/${project.slug}`} section={software ? '/projects' : undefined}>
    <article className={`project-detail detail-review project-${project.slug} locale-${locale}`}>
      <header className="detail-title">
        <a className="detail-back" href={localizedPath(locale, software ? '/projects/#production-tools' : '/projects')}>{ko ? '← 전체 프로젝트' : '← All projects'}</a>
        <div className="detail-meta"><span>{project.year}{project.ongoing && (ko ? '–현재' : '–Present')}</span><span className="project-status">{projectStatusLabel(project.status,locale)}</span></div>
        <h1>{title}</h1>
        <p className="detail-question">{summary?.question ?? project.question}</p>
        {!isRendererStudy&&(resources.length>0||project.repository)&&<div className="report-links">{resources.map(resource=><a href={resource.href} {...(!resource.localized?{target:'_blank',rel:'noopener noreferrer'}:{})} key={resource.href}>{resource.label[locale]}</a>)}{project.repository&&<a href={project.repository} target="_blank" rel="noopener noreferrer">{ko?'코드 보기 ↗':'View code ↗'}</a>}</div>}
        {publications.length > 0 && <div className="project-citations">
          {publications.map(publication => <WritingCitation key={publication.id} publication={publication} />)}
        </div>}
      </header>
      {introGallery && gallery}
      {summary && <ProjectStory summary={summary} locale={locale} tools={project.contribution?.tools[locale]} />}
      {isListeningStudy && <RoomListeningResults locale={locale} description={body} paper={resources.find(resource => resource.kind === 'paper')?.href} />}
      {!isListeningStudy && (body.length > 0 || project.video || Boolean(project.sources?.length)) && <section className="project-depth" id="process" aria-labelledby="process-title">
        <h2 className="always-visible-heading" id="process-title">{project.video && !body.length && !project.sources?.length
          ? (ko ? '데모 영상' : 'Demo')
          : project.status === 'Research concept'
          ? (ko ? '연구 방향과 구현 계획' : 'Research direction and proposed build')
          : (ko ? '작업 과정' : 'Process')}</h2>
        <div className="detail-body">{body.map((text,i)=><p key={i}>{text}</p>)}
          {project.sources&&<p className="detail-sources">{ko?'참고 자료':'Sources'}{project.sources.map(source=><span key={source.href}><br/><a href={source.href}>{source.label} ↗</a></span>)}</p>}
          {project.video&&<div className="detail-video"><iframe src={project.video} title={title} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/></div>}
        </div>
      </section>}
      {project.demo && <section className="project-demo" aria-labelledby="demo-title">
        <h2 id="demo-title">{ko ? 'Passaggio 사용 데모' : 'Passaggio in use'}</h2>
        <video controls playsInline preload="none" poster={imagePreview(project.demo.poster, 1200)} aria-label={ko ? '오디오 변환과 MIDI 편집 데모' : 'Audio conversion and MIDI editing demo'}>
          <source src={project.demo.src} type="video/mp4"/>
          <track kind="captions" src={project.demo.captions[locale]} srcLang={locale} label={ko ? '한국어' : 'English'} default/>
          <a href={project.demo.src}>{ko ? '데모 영상 보기' : 'Watch demo'}</a>
        </video>
        <p>{project.demo.description[locale]}</p>
      </section>}
      {project.plannedSubmission && <section className="project-next-step">
        <h2>{project.plannedSubmission.label[locale]}</h2>
        <p><a href={project.plannedSubmission.href} target="_blank" rel="noopener noreferrer">{project.plannedSubmission.venue} ↗</a><br/>{project.plannedSubmission.description[locale]}</p>
      </section>}
      {project.progress && <section className="research-progress" aria-labelledby="progress-title">
        <header><h2 id="progress-title">{ko?'연구 진행 상황':'Research progress'}</h2></header>
        <ol>{project.progress.map(step=><li key={step.label.en} data-state={step.state}><span className="milestone-state">{progressLabels[step.state][locale]}</span><h3>{step.label[locale]}</h3><p>{step.detail[locale]}</p></li>)}</ol>
      </section>}
      {isRendererStudy ? <RendererStudy locale={locale} resources={resources}/> : <ProjectEvidence slug={project.slug} locale={locale}/>}
      {!isRendererStudy&&summary?.next&&<div className="project-next-step"><h2>{project.slug === 'corrective-impulse-response' ? (ko ? '후속 연구' : 'Follow-up study') : (ko ? '다음 단계' : 'Next step')}</h2><p>{summary.next}</p></div>}
      {!introGallery && gallery}
    </article>
  </PageShell>;
}

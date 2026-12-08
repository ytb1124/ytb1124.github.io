import { imagePreview } from './portfolio-image';
import { PageShell } from './site';
import { getProjectCardCopy, getProjectImage, getProjectResources, localizedPath, type Locale, type Project } from '../data/site';
import { musicProduction, musicProjectPath } from '../data/music-production';
import { koreanProjectBodies } from '../data/korean';
import { projectSummaries } from '../data/project-summaries';
import { getSelectedWriting, writingProjectSlug } from '../data/writing';
import { MacDownloadLink } from './mac-download-link';
import { ProjectEvidence } from './project-evidence';
import { ProjectFigure, ProjectImageGrid, ProjectPhotoGallery, type ProjectImage } from './project-figures';
import { ProjectStory } from './project-story';
import { RoomListeningResults } from './room-listening-results';
import { RendererDemo, RendererStudy } from './renderer-study';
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
  const isCorrective = project.slug === writingProjectSlug;
  const isSoundManna = project.slug === 'sound-manna';
  const isPassaggio = project.slug === 'passaggio';
  const isPonte = project.slug === 'ponte';
  const title = ko ? project.titleKo ?? project.title : project.title;
  const body = ko ? koreanProjectBodies[project.slug] ?? project.body : project.body;
  const summary = projectSummaries[project.slug]?.[locale];
  const resources = getProjectResources(project, locale);
  const primaryResourceHref = resources.find(resource => resource.primary)?.href;
  const publications = isCorrective ? getSelectedWriting(locale) : [];
  const tool = software ? musicProduction.software.find(item => item.projectSlug === project.slug) : undefined;
  const introduction = tool?.description[locale] ?? getProjectCardCopy(project, locale).description;
  const submission = project.plannedSubmission;
  const introGallery = project.galleryPosition === 'intro';
  const overviewFigure = project.overviewFigure;
  const processCount = Math.max(body.length, project.processSteps?.length ?? 0);
  const hasProcessNotes = processCount > 0 || Boolean(project.sources?.length);
  const video = ko ? project.videoKo ?? project.video : project.video;
  const hasVideo = Boolean(video || project.demo || isRendererStudy);
  const featuredCount = introGallery ? project.gallery.length : hasVideo ? 0 : 1;
  const images = project.gallery.map((image, index): ProjectImage => {
    const src = ko ? project.galleryKo?.[image] ?? image : image;
    const caption = project.galleryCaptions?.[index]?.[locale];
    return { src, caption, alt: caption ?? `${title} ${index + 1}` };
  });
  const featuredImages = images.slice(0, featuredCount);
  const process = Array.from({ length: processCount }, (_, index) => {
    const step = project.processSteps?.[index];
    const image = step && images[project.gallery.indexOf(step.image)];
    return { text: body[index], heading: step?.heading[locale], image };
  });
  const extraImages = images.slice(featuredCount).filter(image => !process.some(step => step.image === image));
  if (isCorrective && project.imageKo) {
    const caption = ko
      ? '지성홀과 목표 홀의 음향 응답 비교.'
      : 'Acoustic response comparison between DIMA Jiseong Hall and the target hall.';
    extraImages.unshift({ src: getProjectImage(project, locale), caption, alt: caption });
  }
  const hasSingleHeaderResource = isSoundManna || isRendererStudy || isPassaggio || isPonte;
  const headerResources = resources.filter(resource => hasSingleHeaderResource ? resource.primary : !isCorrective || !resource.kind);
  const links = [
    ...headerResources.map(resource => {
      const className = resource.href === primaryResourceHref ? 'project-primary-link' : undefined;
      const label = resource.label[locale];
      return resource.macDownload
        ? <MacDownloadLink key={resource.href} download={resource.macDownload} href={resource.href} label={label} locale={locale} className={className}/>
        : <a key={resource.href} href={resource.href} className={className}
          {...(!resource.localized ? {target: '_blank', rel: 'noopener noreferrer'} : {})}>{label}</a>;
    }),
    ...(project.repository && !isSoundManna ? [<a href={project.repository} key="code" target="_blank" rel="noopener noreferrer">{ko ? '코드 보기 ↗' : 'View code ↗'}</a>] : []),
  ];
  const videoTitle = isPassaggio ? (ko ? 'Passaggio 튜토리얼' : 'Passaggio tutorial') : ko ? '시연 영상' : hasProcessNotes ? 'Project video' : 'Demo';
  const leadMedia = (hasVideo || featuredImages.length > 0) ? <>
    {video && <section id={hasProcessNotes ? undefined : 'process'} aria-labelledby="project-video-title">
      <h2 id="project-video-title">{videoTitle}</h2>
      <div className="detail-video">
        <iframe src={video} title={`${title} · ${videoTitle}`} loading="lazy" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>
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
    {isRendererStudy && <RendererDemo locale={locale}/>}
    {!isListeningStudy && featuredImages.length > 0 && <section aria-labelledby="featured-media-title">
      <h2 id="featured-media-title">{introGallery ? (ko ? '측정 현장' : 'Measurement setup') : (ko ? '프로젝트 화면' : 'Project screenshot')}</h2>
      <div className={introGallery ? 'project-image-grid' : 'project-lead-image'}>
        {featuredImages.map(image => <ProjectFigure key={image.src} image={image}
          sizes={introGallery ? '(max-width: 819px) 45vw, (max-width: 1199px) 22vw, 270px' : '(max-width: 819px) 94vw, (max-width: 1199px) 45vw, 560px'} eager/>)}
      </div>
    </section>}
  </> : undefined;
  // The production tools keep their /music-production/ URLs but are listed on Projects.
  return <PageShell locale={locale} path={software ? musicProjectPath(project.slug) : `/projects/${project.slug}`} section={software ? '/projects' : undefined}>
    <article className={`project-detail detail-review project-${project.slug} locale-${locale}`}>
      <header className="detail-title">
        <div className="detail-heading-meta">
          <a className="detail-back" href={localizedPath(locale, software ? '/projects/#production-tools' : '/projects')}>{ko ? '← 전체 프로젝트' : '← All projects'}</a>
          <div className="detail-meta">
            <span>{project.year}{project.ongoing && (ko ? '–현재' : '–Present')}</span>
          </div>
        </div>
        <h1>{title}</h1>
        {(introduction || links.length > 0) && <div className="detail-summary-row">
          {introduction && <p className="detail-description">{introduction}</p>}
          {links.length > 0 && <div className="detail-header-links">{links}</div>}
        </div>}
        {submission && <section className="project-submission" aria-labelledby="submission-title">
          <h2 id="submission-title">{submission.label[locale]}</h2>
          <p><a className="text-link" href={submission.href} target="_blank" rel="noopener noreferrer">{submission.venue} ↗</a><br/>
            {submission.projectNote[locale]}</p>
        </section>}
        {publications.length > 0 && <section className="project-publications" aria-label={ko ? '발표논문과 기고문' : 'Paper and article'}>
          <div className="project-citations">
            {publications.map(publication => <div className="project-publication" key={publication.id}>
              {publication.award && <p className="project-publication-award">{publication.award}</p>}
              <WritingCitation publication={publication} showLink={false}/>
              {publication.href && publication.linkLabel && <a className="text-link project-publication-link"
                href={publication.href} target="_blank" rel="noopener noreferrer">{publication.linkLabel}</a>}
            </div>)}
          </div>
        </section>}
      </header>
      {isListeningStudy && overviewFigure && <section className="room-study-figure" aria-labelledby="room-study-figure-title">
        <h2 id="room-study-figure-title">{ko ? '실험과 결과 한눈에 보기' : 'Study at a glance'}</h2>
        {overviewFigure.takeaway && <p className="room-study-takeaway">{overviewFigure.takeaway[locale]}</p>}
        <ProjectFigure image={{ ...overviewFigure, alt: overviewFigure.caption[locale], caption: overviewFigure.caption[locale] }}
          sizes="(max-width: 1199px) 94vw, 1120px" eager/>
      </section>}
      <ProjectStory summary={summary} locale={locale} media={isListeningStudy ? undefined : leadMedia}/>
      {isListeningStudy && <>
        <RoomListeningResults locale={locale} description={body}/>
        <section className="project-depth room-study-setup" aria-labelledby="room-study-setup-title">
          <h2 id="room-study-setup-title">{ko ? '측정 현장과 좌석 배치' : 'Measurement setup and seat layout'}</h2>
          <ProjectImageGrid images={featuredImages} sizes="(max-width: 560px) 94vw, (max-width: 1199px) 46vw, 552px"/>
        </section>
      </>}
      {!isListeningStudy && !isRendererStudy && hasProcessNotes && <section className="project-depth project-process" id="process" aria-labelledby="process-title">
        <h2 className="always-visible-heading" id="process-title">{project.status === 'Research concept'
          ? (ko ? '연구 방향과 구현 계획' : 'Research direction and proposed build')
          : (ko ? '작업 과정' : 'Process')}</h2>
        <div className="project-process-steps">
          {process.map(({ text, heading, image }, index) => <div className="project-process-step" key={index}>
            <div className="project-process-copy">
              {heading && <h3>{heading}</h3>}
              {text && <p>{text}</p>}
            </div>
            {image && <ProjectFigure image={image} sizes="(max-width: 760px) 92vw, 460px"/>}
          </div>)}
        </div>
        {project.sources?.length ? <div className="report-links">{project.sources.map(source => <a key={source.href} href={source.href}>{source.label} ↗</a>)}</div> : null}
      </section>}
      {isRendererStudy && <RendererStudy locale={locale} images={images} resources={resources}/>}
      {project.progress && <details className="detail-disclosure research-progress">
        <summary>{ko ? '연구 진행 상황' : 'Research progress'}</summary>
        <ol>{project.progress.map(step=><li key={step.label.en} data-state={step.state}><span className="milestone-state">{progressLabels[step.state][locale]}</span><h3>{step.label[locale]}</h3><p>{step.detail[locale]}</p></li>)}</ol>
        {isPassaggio && <ProjectEvidence locale={locale}/>}
      </details>}
      {!isRendererStudy && summary?.next && <div className="project-next-step">
        <h2>{isCorrective ? (ko ? '후속 연구' : 'Follow-up study') : (ko ? '다음 단계' : 'Next step')}</h2>
        <p>{summary.next}{isCorrective && <> <a className="text-link"
          href={localizedPath(locale, '/projects/room-correction-listening-study')}>{ko ? '후속 연구 보기 →' : 'Read the follow-up study →'}</a></>}</p>
      </div>}
      {!isRendererStudy && <ProjectPhotoGallery images={extraImages} locale={locale}/>}
    </article>
  </PageShell>;
}

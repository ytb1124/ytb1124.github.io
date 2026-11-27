import { PageIntro } from './page-intro';
import { PortfolioImage } from './portfolio-image';
import { musicProduction, softwareHref } from '../data/music-production';
import { site, type Locale } from '../data/site';
import { PageShell, YoutubeEmbed } from './site';
import { LiveCredits } from './live-credits';
import { ProductionGallery } from './production-gallery';
import './music-production.css';

export function MusicProduction({ locale }: { locale: Locale }) {
  const ko = locale === 'ko';
  return <PageShell locale={locale} path="/music-production"><div className="music-overview overview-page">
    <PageIntro eyebrow={ko?'공연 · 녹음 · 믹싱':'LIVE SOUND · RECORDING · MIXING'} title={ko?'음악 제작':'Music Production'} description={site.pageContent[locale].music.intro} />
    <nav className="section-jumps" aria-label={ko?'음악 제작 분야':'Music production sections'}><a href="#production-projects">{ko?'주요 작업':'Selected projects'} ↓</a><a href="#software">{ko?'소프트웨어':'Software'} ↓</a><a href="#recording-mixing">{ko?'녹음과 믹싱':'Recording & mixing'} ↓</a><a href="#live-credits">{ko?'공연 기록':'Live sound credits'} ↓</a></nav>
    <section id="production-projects" className="production-picks">
      <div className="compact-section-head"><h2>{musicProduction.selectedProjects.title[locale]}</h2></div>
      <ProductionGallery tiles={musicProduction.selectedProjects.projects.map(project => ({
          id: project.id, year: project.year, title: ko ? project.titleKo ?? project.title : project.title,
          cover: <PortfolioImage className="music-tile-cover" src={project.image} alt="" width={600} height={400} sizes="(max-width: 1000px) 30vw, 360px" loading="eager"/>,
          detail: <>
            <p className="production-focus">{project.category[locale]}</p>
            <p>{project.question[locale]}</p>
            {project.body[locale].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            <div className="production-resource-links">
              {project.websiteUrl && <a className="text-link" href={project.websiteUrl} target="_blank" rel="noopener noreferrer">{ko ? 'MATRIX 사이트 방문 ↗' : 'Visit MATRIX ↗'}</a>}
              {project.videoUrl && <a className="text-link" href={project.videoUrl} target="_blank" rel="noopener noreferrer">{ko ? '영상 보기 ↗' : 'Watch video ↗'}</a>}
              {project.reports && <a className="text-link" href={project.reports[locale]} target="_blank" rel="noopener noreferrer">{ko ? '보고서 읽기 ↗' : 'Read report ↗'}</a>}
            </div>
            {project.videoUrl && <YoutubeEmbed url={project.videoUrl} locale={locale}/>}
            {!!project.sources.length && <div className="selected-project-sources">
              <span>{ko ? '참고 자료' : 'Sources'}</span>
              {project.sources.map(source => <a href={source.href} target="_blank" rel="noopener noreferrer" key={source.href}>{ko ? source.labelKo ?? source.label : source.label} ↗</a>)}
            </div>}
            {project.gallery.length > 1 && <div className="production-photos">{project.gallery.slice(1).map(src => <PortfolioImage key={src} src={src} alt="" width={600} height={400} sizes="auto, 240px"/>)}</div>}
          </>
      }))}/>
    </section>
    <section id="software" className="music-software">
      <div className="compact-section-head"><h2>{ko ? '소프트웨어' : 'Software'}</h2></div>
      <div className="music-tile-grid">{musicProduction.software.map(tool => {
        const href = softwareHref(tool, locale);
        return <article className="music-tile" key={tool.name}>
          <a href={href} target={tool.href ? '_blank' : undefined} rel={tool.href ? 'noopener noreferrer' : undefined}>
            <PortfolioImage className={'music-tile-cover' + (tool.image.endsWith('.svg') ? ' software-icon' : '')} src={tool.image} alt="" width={600} height={400} sizes="(max-width: 1000px) 30vw, 360px"/>
            <h3>{tool.name}</h3>
          </a>
          <p>{tool.description[locale]}</p>
        </article>;
      })}</div>
    </section>
    <section id="recording-mixing" className="recording-mixing"><div className="compact-section-head"><h2>{ko?'녹음과 믹싱':'Recording & mixing'}</h2></div><div className="recording-mixing-grid"><article className="recording-compact"><a href={musicProduction.studio.playlistUrl} target="_blank" rel="noopener noreferrer"><PortfolioImage src={musicProduction.studio.cover} alt="Merry Night" width={200} height={200} sizes="110px"/></a><div><span className="section-eyebrow">{ko?'스튜디오 녹음 · 2026':'STUDIO RECORDING · 2026'}</span><h3>{musicProduction.studio.albumTitle}</h3><p>{musicProduction.studio.note[locale]}</p><a className="text-link" href={musicProduction.studio.playlistUrl} target="_blank" rel="noopener noreferrer">{ko?'앨범 듣기 ↗':'Listen to the album ↗'}</a><section className="album-track-details"><h4 className="always-visible-heading">{ko?'곡 목록':'Track list'}</h4><ol>{musicProduction.studio.tracks.map(track=><li key={track.title}><span>{track.title}</span><time>{track.duration}</time></li>)}</ol></section></div></article><article className="mixing-compact"><span className="section-eyebrow">{ko?'라이브 믹싱':'LIVE MIXING'}</span><h3>{musicProduction.mixing.title[locale]}</h3><p>{musicProduction.mixing.description[locale]}</p><a className="text-link" href={musicProduction.mixing.playlistUrl} target="_blank" rel="noopener noreferrer">{ko?'YouTube에서 듣기 ↗':'Listen on YouTube ↗'}</a></article></div></section>
    <section id="live-credits" className="live-credits-section"><div className="compact-section-head"><h2>{ko ? '공연 참여 기록' : musicProduction.credits.title}</h2></div><LiveCredits locale={locale}/></section>
  </div></PageShell>;
}

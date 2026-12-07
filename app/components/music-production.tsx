import { PageIntro } from './page-intro';
import { PortfolioImage } from './portfolio-image';
import { musicProduction, productionPath } from '../data/music-production';
import { localizedPath, site, type Locale } from '../data/site';
import { PageShell } from './site';
import { LiveCredits } from './live-credits';
import { ProductionGallery } from './production-gallery';
import './music-production.css';

export function MusicProduction({ locale }: { locale: Locale }) {
  const ko = locale === 'ko';
  const { selectedProjects, studio, mixing, credits } = musicProduction;
  const recordingTitle = ko ? '녹음과 믹싱' : 'Recording & Mixing';
  const creditsTitle = ko ? '주요 공연 참여 기록' : credits.title;
  return <PageShell locale={locale} path="/music-production"><div className="music-overview overview-page">
    <PageIntro title={ko ? '음악 제작' : 'Music Production'} description={site.pageContent[locale].music.intro}
      action={<nav className="music-section-links" aria-label={ko ? '음악 제작 분야' : 'Music production sections'}>
        <a className="text-link" href="#production-projects">{selectedProjects.title[locale]} ↓</a>
        <a className="text-link" href="#recording-mixing">{recordingTitle} ↓</a>
        <a className="text-link" href="#live-credits">{creditsTitle} ↓</a>
      </nav>}
    />
    <section id="production-projects" className="production-picks" aria-labelledby="music-projects-title">
      <div className="compact-section-head"><h2 id="music-projects-title">{selectedProjects.title[locale]}</h2></div>
      <ProductionGallery tiles={selectedProjects.projects.map((project, index) => ({
          id: project.id, year: project.year, title: ko ? project.titleKo ?? project.title : project.title,
          description: project.description[locale],
          cover: <PortfolioImage className="music-tile-cover" src={ko ? project.galleryKo?.[project.image] ?? project.image : project.image} alt="" width={640} height={360}
            sizes="(max-width: 760px) clamp(84px, 28vw, 152px), (max-width: 1200px) 30vw, 360px"
            loading={index === 0 ? 'eager' : 'lazy'}/>,
          href: localizedPath(locale, productionPath(project)),
      }))}/>
    </section>
    <section id="recording-mixing" className="recording-mixing" aria-labelledby="recording-mixing-title">
      <div className="compact-section-head"><h2 id="recording-mixing-title">{recordingTitle}</h2></div>
      <div className="recording-mixing-grid">
        <article className="recording-compact">
          <a href={studio.playlistUrl} target="_blank" rel="noopener noreferrer"
            aria-label={ko ? `${studio.albumTitle} 듣기` : `Listen to ${studio.albumTitle}`}>
            <PortfolioImage src={studio.cover} alt="" width={200} height={200} sizes="(max-width: 540px) 90px, 110px"/>
          </a>
          <div>
            <span className="section-eyebrow">{ko ? '스튜디오 녹음 · 2026' : 'Studio recording · 2026'}</span>
            <h3>{studio.albumTitle}</h3>
            <p>{studio.note[locale]}</p>
            <a className="text-link" href={studio.playlistUrl} target="_blank" rel="noopener noreferrer">{ko ? '앨범 듣기 ↗' : 'Listen to the album ↗'}</a>
            <details className="album-track-details">
              <summary>{ko ? '곡 목록' : 'Track list'}</summary>
              <ol>{studio.tracks.map(track => <li key={track.title}><span>{track.title}</span><time>{track.duration}</time></li>)}</ol>
            </details>
          </div>
        </article>
        <article className="mixing-compact recording-compact">
          <a className="mixing-thumbnail" href={mixing.playlistUrl} target="_blank" rel="noopener noreferrer"
            aria-label={ko ? 'YouTube에서 공연 믹싱 재생목록 열기' : 'Open the mixing playlist on YouTube'}>
            <PortfolioImage src={mixing.thumbnail} alt="" width={320} height={180} sizes="(max-width: 540px) 90px, 110px"/>
          </a>
          <div>
            <h3>{mixing.title[locale]}</h3>
            <p>{mixing.description[locale]}</p>
            <a className="text-link" href={mixing.playlistUrl} target="_blank" rel="noopener noreferrer">{ko ? 'YouTube에서 듣기 ↗' : 'Listen on YouTube ↗'}</a>
          </div>
        </article>
      </div>
    </section>
    <section id="live-credits" className="live-credits-section" aria-labelledby="live-credits-title">
      <div className="compact-section-head"><h2 id="live-credits-title">{creditsTitle}</h2></div>
      <LiveCredits locale={locale}/>
    </section>
  </div></PageShell>;
}

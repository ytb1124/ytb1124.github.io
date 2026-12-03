import Image from 'next/image';
import { PageShell, YoutubeEmbed } from '../components/site';
import { ProfileTimeline, type TimelineChapter } from '../components/profile-timeline';
import { site } from '../data/site';
import story from '../../content/profile-story.json';
import './profile.css';

export const dynamic = 'force-static';

const podcastUrl = 'https://youtu.be/FkPcCPqDZV0?si=xatYoRNts6ZmmDDR';

export default function ProfilePage({ locale = 'en' as const }: { locale?: 'en' | 'ko' }) {
  const ko = locale === 'ko';
  const copy = story[locale];
  const home = ko ? site.koreanHome : site.home;
  return <PageShell locale={locale} path="/profile">
    <div className="profile-page">
      <header className="profile-intro">
        <div className="profile-intro-portrait">
          <Image src={site.assets.homePortrait} alt={ko ? '유태빈' : 'Taebin Yoo'} width={720} height={960} priority />
        </div>
        {/* The same introduction as the home page. */}
        <div className="profile-intro-copy">
          <h1>{ko ? '유태빈' : site.name}</h1>
          <p className="profile-intro-role">{home.role}</p>
          <p>{home.intro.map((phrase, index) => <span key={phrase}>{index > 0 && ' '}<span className="profile-intro-phrase">{phrase}</span></span>)}</p>
        </div>
      </header>

      <ProfileTimeline
        chapters={story.chapters as TimelineChapter[]}
        locale={locale}
        title={copy.storyTitle}
        expandAll={copy.expandAll}
        collapseAll={copy.collapseAll}
      />
      {/* Without JavaScript the chapters cannot be opened, so show them in full. */}
      <noscript><style>{'.profile-chapter-detail{grid-template-rows:1fr!important;opacity:1!important}.life-story-all,.profile-chapter-icon{display:none!important}'}</style></noscript>

      <section className="profile-podcast" aria-labelledby="profile-podcast-title">
        <p className="profile-podcast-label">{copy.podcast.label}</p>
        <h2 id="profile-podcast-title">{copy.podcast.title}</h2>
        <p className="profile-podcast-copy">{copy.podcast.copy}</p>
        <YoutubeEmbed locale={locale} title={copy.podcast.title} />
        <a className="profile-podcast-link" href={podcastUrl} target="_blank" rel="noopener noreferrer">{copy.podcast.link}</a>
      </section>
    </div>
  </PageShell>;
}

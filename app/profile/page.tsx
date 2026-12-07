import Image from 'next/image';
import { PageShell, YoutubeEmbed } from '../components/site';
import { ProfileDetails } from '../components/profile-details';
import { ProfileExperience } from '../components/profile-experience';
import { ProfilePodcastHeading } from '../components/profile-podcast-heading';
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
          <p>{home.intro.join(' ')}</p>
        </div>
      </header>

      <ProfileDetails>
        <ProfileTimeline
          chapters={story.chapters as TimelineChapter[]}
          locale={locale}
          title={copy.storyTitle}
          expandAll={copy.expandAll}
          collapseAll={copy.collapseAll}
        />

        <ProfileExperience locale={locale} expandAll={copy.expandAll} collapseAll={copy.collapseAll}/>
      </ProfileDetails>
      {/* Show the chapters and episode notes when interactive controls are unavailable. */}
      <noscript><style>{'.profile-chapter-detail{grid-template-rows:1fr!important;opacity:1!important;visibility:visible!important}.life-story-all,.profile-chapter-icon,.profile-podcast-toggle{display:none!important}.profile-podcast-copy[hidden]{display:block!important}'}</style></noscript>

      <section className="profile-podcast" aria-labelledby="profile-podcast-title">
        <ProfilePodcastHeading {...copy.podcast} />
        <YoutubeEmbed url={podcastUrl} locale={locale} title={copy.podcast.title} />
      </section>
    </div>
  </PageShell>;
}

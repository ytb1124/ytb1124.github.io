import { PageIntro } from '../components/page-intro';
import { PageShell, YoutubeEmbed } from '../components/site';
import { site, localizedPath } from '../data/site';
import { koreanProfile } from '../data/korean';
import Image from 'next/image';
import { PortfolioImage } from '../components/portfolio-image';

export const dynamic = 'force-static';

export default function ProfilePage({locale='en' as const}:{locale?:'en'|'ko'}) {
  const ko = locale === 'ko';
  const copy = site.pageContent[locale].profile;
  const profile = ko ? {...site.profile,...koreanProfile} : site.profile;
  const storySections = [
    { title: copy.storySections[0], paragraphs: profile.paragraphs.slice(0, 2) },
    { title: copy.storySections[1], paragraphs: profile.paragraphs.slice(2) },
    { title: copy.storySections[2], paragraphs: profile.educationParagraphs },
    { title: copy.storySections[3], paragraphs: profile.workParagraphs },
  ];
  const paragraphs = (text: string) => text.split(/\n\s*\n/).map(paragraph => <p key={paragraph}>{paragraph}</p>);
  return <PageShell locale={locale} path="/profile">
    <div className="about-overview overview-page">
      <PageIntro eyebrow={ko ? '유태빈' : 'TAEBIN YOO'} title={profile.title} description={copy.intro}
        action={<a className="text-link" href={localizedPath(locale,'/experience')}>{ko ? '학력과 경력 보기 →' : 'Education and experience →'}</a>}
        aside={<Image src={site.assets.homePortrait} alt={ko ? '유태빈' : 'Taebin Yoo'} width={300} height={400} priority />}
      />
      <section className="about-research"><div><h2>{copy.originTitle}</h2>{paragraphs(copy.origin)}</div><div id="next"><h2>{copy.futureTitle}</h2><blockquote className="about-question">{copy.futureQuestion}</blockquote>{paragraphs(copy.future)}</div></section>
      <section className="profile-story-details"><h2 className="always-visible-heading">{copy.storyTitle}</h2><div className="story-reader">{storySections.map(section => <section className="story-section" key={section.title}><h3>{section.title}</h3><div className="story-copy">{section.paragraphs.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div></section>)}</div><div className="profile-collage">{site.assets.profileGallery.map(src=><PortfolioImage key={src} src={src} alt="" width={800} height={900} sizes="auto, (max-width: 760px) 45vw, 280px"/>)}</div><section className="profile-media"><YoutubeEmbed locale={locale}/><div><h2>{ko ? '팟캐스트' : 'Podcast'}</h2><a className="text-link" href="https://youtu.be/FkPcCPqDZV0?si=xatYoRNts6ZmmDDR">{ko ? '이야기 들어보기 ↗' : 'Watch the conversation ↗'}</a></div></section></section>
    </div>
  </PageShell>;
}

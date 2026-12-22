import { localizedPath, type Locale } from '../data/site';
import { PortfolioImage } from './portfolio-image';
import { ProfileChapters } from './profile-chapters';

type Localized = Record<Locale, string>;

export type TimelineChapter = {
  id: string;
  period: Localized;
  title: Localized;
  subtitle?: Localized;
  summary: Localized;
  emphasis?: boolean;
  paragraphs: Record<Locale, string[]>;
  images?: { src: string; width: number; height: number; alt: Localized; caption?: Localized }[];
  links?: { href: string; label: Localized }[];
};

/**
 * My Story: chapters start closed with their period, title and any emphasized fact.
 * Summaries and details stay in the HTML for reading without JavaScript.
 */
export function ProfileTimeline({ chapters, locale, title, expandAll, collapseAll }: {
  chapters: TimelineChapter[];
  locale: Locale;
  title: string;
  expandAll: string;
  collapseAll: string;
}) {
  return <ProfileChapters id="life-story" title={title} expandAll={expandAll} collapseAll={collapseAll}
    chapters={chapters.map(chapter => ({
      id: chapter.id,
      title: chapter.title[locale],
      period: chapter.period[locale],
      note: chapter.emphasis && <>
        {chapter.subtitle && <span>{chapter.subtitle[locale]}</span>}
        <span>{chapter.summary[locale]}</span>
      </>,
      content: <>
        {!chapter.emphasis && <>
          {chapter.subtitle && <p>{chapter.subtitle[locale]}</p>}
          <p>{chapter.summary[locale]}</p>
        </>}
        {chapter.paragraphs[locale].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
        {chapter.images && chapter.images.length > 0 && <div className="profile-chapter-photos">
          {chapter.images.map(image => <figure key={image.src}>
            <PortfolioImage src={image.src} alt={image.alt[locale]} width={image.width} height={image.height} sizes="(max-width: 640px) 45vw, 240px" />
            {image.caption && <figcaption>{image.caption[locale]}</figcaption>}
          </figure>)}
        </div>}
        {chapter.links && chapter.links.length > 0 && <p className="profile-chapter-links">
          {chapter.links.map(link => <a key={link.href} href={link.href.startsWith('/') ? localizedPath(locale, link.href) : link.href}>{link.label[locale]}</a>)}
        </p>}
      </>,
    }))}/>;
}

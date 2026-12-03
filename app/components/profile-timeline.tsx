'use client';

import { useState } from 'react';
import type { Locale } from '../data/site';
import { PortfolioImage } from './portfolio-image';

type Localized = Record<Locale, string>;

export type TimelineChapter = {
  id: string;
  period: Localized;
  title: Localized;
  subtitle?: Localized;
  summary: Localized;
  /** Shows the summary as a fact to keep in view, such as an admission. */
  emphasis?: boolean;
  paragraphs: Record<Locale, string[]>;
  images?: { src: string; width: number; height: number; alt: Localized; caption?: Localized }[];
  links?: { href: string; label: Localized }[];
};

/**
 * My Story: an ordered list of chapters. Each starts closed and shows its
 * period, title and summary. Several can be open at once, and the detail stays
 * in the page (and in the HTML) so it reads without JavaScript.
 */
export function ProfileTimeline({ chapters, locale, title, expandAll, collapseAll }: {
  chapters: TimelineChapter[];
  locale: Locale;
  title: string;
  expandAll: string;
  collapseAll: string;
}) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const allOpen = open.size === chapters.length;
  const toggle = (id: string) => setOpen(current => {
    const next = new Set(current);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });

  return (
    <section className="life-story" aria-labelledby="life-story-title">
      <div className="life-story-head">
        <h2 id="life-story-title">{title}</h2>
        <button
          type="button"
          className="life-story-all"
          aria-controls={chapters.map(chapter => `chapter-${chapter.id}-detail`).join(' ')}
          aria-expanded={allOpen}
          onClick={() => setOpen(allOpen ? new Set() : new Set(chapters.map(chapter => chapter.id)))}
        >{allOpen ? collapseAll : expandAll}</button>
      </div>
      <ol className="profile-timeline">
        {chapters.map(chapter => {
          const isOpen = open.has(chapter.id);
          const detailId = `chapter-${chapter.id}-detail`;
          return (
            <li key={chapter.id} className={`profile-chapter${isOpen ? ' is-open' : ''}`} id={`chapter-${chapter.id}`}>
              <p className="profile-chapter-period">{chapter.period[locale]}</p>
              {/* The button's hit area stretches over the whole head, summary included. */}
              <div className="profile-chapter-head">
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={detailId} onClick={() => toggle(chapter.id)}>
                    <span className="profile-chapter-title">{chapter.title[locale]}</span>
                    {chapter.subtitle && <span className="profile-chapter-subtitle">{chapter.subtitle[locale]}</span>}
                    <span className="profile-chapter-icon" aria-hidden="true" />
                  </button>
                </h3>
                <p className={`profile-chapter-summary${chapter.emphasis ? ' is-emphasis' : ''}`}>{chapter.summary[locale]}</p>
              </div>
              <div className="profile-chapter-detail" id={detailId} inert={!isOpen}>
                <div className="profile-chapter-detail-inner">
                  {chapter.paragraphs[locale].map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                  {chapter.images && chapter.images.length > 0 && (
                    <div className="profile-chapter-photos">
                      {chapter.images.map(image => (
                        <figure key={image.src}>
                          <PortfolioImage src={image.src} alt={image.alt[locale]} width={image.width} height={image.height} sizes="(max-width: 640px) 45vw, 240px" />
                          {image.caption && <figcaption>{image.caption[locale]}</figcaption>}
                        </figure>
                      ))}
                    </div>
                  )}
                  {chapter.links && chapter.links.length > 0 && (
                    <p className="profile-chapter-links">
                      {chapter.links.map(link => <a key={link.href} href={locale === 'ko' && link.href.startsWith('/') ? `/ko${link.href}` : link.href}>{link.label[locale]}</a>)}
                    </p>
                  )}
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

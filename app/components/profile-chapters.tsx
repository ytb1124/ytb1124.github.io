'use client';

import { useState, type ReactNode } from 'react';

export type ProfileChapter = {
  id: string;
  title: string;
  period?: string;
  note?: ReactNode;
  content: ReactNode;
};

export function ProfileChapters({ id, title, chapters, defaultOpen = [], expandAll, collapseAll }: {
  id: string;
  title: string;
  chapters: ProfileChapter[];
  defaultOpen?: string[];
  expandAll: string;
  collapseAll: string;
}) {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(defaultOpen));
  const allOpen = open.size === chapters.length;
  const toggle = (chapterId: string) => setOpen(current => {
    const next = new Set(current);
    if (next.has(chapterId)) next.delete(chapterId); else next.add(chapterId);
    return next;
  });

  return (
    <section className="profile-chapters" id={id} aria-labelledby={`${id}-title`}>
      <div className="life-story-head">
        <h2 id={`${id}-title`}>{title}</h2>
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
              {chapter.period && <p className="profile-chapter-period">{chapter.period}</p>}
              <div className="profile-chapter-head">
                <h3>
                  <button type="button" aria-expanded={isOpen} aria-controls={detailId} onClick={() => toggle(chapter.id)}>
                    <span className="profile-chapter-title">{chapter.title}</span>
                    {chapter.note && <span className="profile-chapter-note">{chapter.note}</span>}
                    <span className="profile-chapter-icon" aria-hidden="true" />
                  </button>
                </h3>
              </div>
              <div className="profile-chapter-detail" id={detailId}>
                <div className="profile-chapter-detail-inner">{chapter.content}</div>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

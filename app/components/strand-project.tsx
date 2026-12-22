'use client';

import { useState } from 'react';
import { PortfolioImage } from './portfolio-image';
import { getProjectImage, Locale, localizedPath, Project } from '../data/site';

/**
 * A home project row. Closed, the image, title or + opens it in place to show
 * four highlights. Open, the title or − closes it, the image opens in the site
 * lightbox, and More details links to the project page.
 */
export function StrandProject({ project, locale }: { project: Project; locale: Locale }) {
  const [open, setOpen] = useState(false);
  const ko = locale === 'ko';
  // A short label replaces the long bracketed description, which stays on the project page.
  const title = project.shortTitle?.[locale] ?? (ko ? project.titleKo ?? project.title : project.title).replace(/\s*\([^)]*\)\s*$/, '');
  const href = localizedPath(locale, `/projects/${project.slug}`);
  // A short bracketed note sits on its own line under the name.
  const [name, note] = title.split(/\s+(?=\()/);
  const highlights = project.highlights?.[locale] ?? [];
  const bodyId = `strand-${project.slug}`;

  return (
    <div className={`strand-project${open ? ' is-open' : ''}`}>
      <div className="strand-project-head">
        <span
          className={`strand-project-media${project.slug === 'sound-manna' ? ' ensemble-thumbnail' : ''}`}
          data-no-lightbox={open ? undefined : ''}
          onClick={event => { if (!open) { event.stopPropagation(); setOpen(true); } }}
        >
          <PortfolioImage src={getProjectImage(project, locale)} alt={title} width={1200} height={800} sizes="120px" loading="lazy" />
        </span>
        <span className="strand-project-copy">
          <span className="strand-project-year">{project.year}</span>
          <button className="strand-project-title" type="button" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen(value => !value)}>{name}{note && <span className="strand-project-note">{note}</span>}</button>
        </span>
        <button
          className="strand-project-toggle" type="button" aria-expanded={open} aria-controls={bodyId}
          aria-label={open ? (ko ? '접기' : 'Collapse') : (ko ? '펼치기' : 'Expand')}
          onClick={() => setOpen(value => !value)}
        />
      </div>
      {!open && project.homeResult && <p className="strand-project-result">{project.homeResult[locale]}</p>}
      {open && <div className="strand-project-body" id={bodyId}>
        {highlights.length > 0 && <ul>{highlights.map(line => <li key={line}>{line}</li>)}</ul>}
        <a className="strand-project-more" href={href}>{ko ? '자세히 보기' : 'More details'} <span aria-hidden="true">→</span></a>
      </div>}
    </div>
  );
}

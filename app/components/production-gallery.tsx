'use client';

import { useEffect, useState, type ReactNode } from 'react';

type ProductionTile = {
  id: string;
  title: string;
  year: string;
  cover: ReactNode;
  detail: ReactNode;
};

export function ProductionGallery({ tiles }: { tiles: ProductionTile[] }) {
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    function selectFromLink() {
      const match = tiles.find(tile => window.location.hash === `#pick-${tile.id}`);
      setOpen(match?.id ?? null);
    }
    selectFromLink();
    window.addEventListener('hashchange', selectFromLink);
    return () => window.removeEventListener('hashchange', selectFromLink);
  }, [tiles]);

  function toggle(id: string) {
    const next = open === id ? null : id;
    const url = new URL(window.location.href);
    url.hash = next ? `pick-${next}` : '';
    window.history.replaceState(window.history.state, '', url);
    setOpen(next);
  }

  return <>
    <div className="music-tile-grid">
      {tiles.map(tile => <article key={tile.id} className="music-tile">
        <h3><button type="button" id={`pick-${tile.id}`} data-no-lightbox
          aria-expanded={open === tile.id} aria-controls={`detail-${tile.id}`}
          onClick={() => toggle(tile.id)}>
          {tile.cover}
          <span className="music-tile-label"><span>{tile.title}</span><span aria-hidden="true">{open === tile.id ? '−' : '+'}</span></span>
          <span className="music-tile-year">{tile.year}</span>
        </button></h3>
      </article>)}
    </div>
    {tiles.map(tile => <div key={tile.id} id={`detail-${tile.id}`} role="region" aria-labelledby={`pick-${tile.id}`}
      className="music-project-detail" hidden={open !== tile.id}>
      {tile.detail}
    </div>)}
  </>;
}

'use client';

import { useState, type ReactNode } from 'react';

type ProductionTile = {
  id: string;
  title: string;
  year: string;
  cover: ReactNode;
  detail: ReactNode;
};

export function ProductionGallery({ tiles }: { tiles: ProductionTile[] }) {
  const [open, setOpen] = useState<string | null>(null);

  return <>
    <div className="music-tile-grid">
      {tiles.map(tile => <article key={tile.id} className="music-tile">
        <h3><button type="button" id={`pick-${tile.id}`} data-no-lightbox
          aria-expanded={open === tile.id} aria-controls={`detail-${tile.id}`}
          onClick={() => setOpen(open === tile.id ? null : tile.id)}>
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

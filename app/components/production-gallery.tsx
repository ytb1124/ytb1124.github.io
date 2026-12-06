'use client';

import { useEffect, type ReactNode } from 'react';

type ProductionTile = {
  id: string;
  title: string;
  description: string;
  year: string;
  cover: ReactNode;
  href: string;
};

export function ProductionGallery({ tiles }: { tiles: ProductionTile[] }) {
  useEffect(() => {
    // Older CVs link to the former expandable cards.
    function followLegacyLink() {
      const tile = tiles.find(item => window.location.hash === `#pick-${item.id}`);
      if (tile) window.location.replace(tile.href);
    }
    followLegacyLink();
    window.addEventListener('hashchange', followLegacyLink);
    return () => window.removeEventListener('hashchange', followLegacyLink);
  }, [tiles]);

  return <div className="music-tile-grid">
    {tiles.map(tile => <article key={tile.id} className="music-tile">
      <a id={`pick-${tile.id}`} href={tile.href}>
        {tile.cover}
        <div className="music-tile-copy">
          <span className="music-tile-year">{tile.year}</span>
          <h3>{tile.title}</h3>
          <p>{tile.description}</p>
        </div>
      </a>
    </article>)}
  </div>;
}

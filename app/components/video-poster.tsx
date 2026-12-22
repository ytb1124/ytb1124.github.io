'use client';

import { useState } from 'react';
import './video-poster.css';

/**
 * Shows the video's thumbnail and loads the YouTube player only when it is
 * played, so pages open quickly. Without JavaScript it links to YouTube.
 */
export function VideoPoster({ src, title, locale }: { src: string; title: string; locale: 'en' | 'ko' }) {
  const [playing, setPlaying] = useState(false);
  const id = new URL(src).pathname.split('/').pop() ?? '';
  if (playing) {
    const player = new URL(src);
    player.searchParams.set('autoplay', '1');
    return <iframe src={player.href} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>;
  }
  return <a className="video-poster" href={`https://www.youtube.com/watch?v=${id}`}
    aria-label={locale === 'ko' ? `${title} 재생` : `Play ${title}`}
    onClick={event => {
      // Leave modified clicks alone so the video can still open in a new tab.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      setPlaying(true);
    }}>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={`https://i.ytimg.com/vi/${id}/hq720.jpg`} alt="" width={1280} height={720} loading="lazy" decoding="async"/>
    <span className="video-poster-play" aria-hidden="true"/>
  </a>;
}

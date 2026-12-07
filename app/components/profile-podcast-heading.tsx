'use client';

import { useState } from 'react';

export function ProfilePodcastHeading({ label, title, detailsLabel, copy }: {
  label: string;
  title: string;
  detailsLabel: string;
  copy: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return <header className="profile-podcast-heading">
    <p className="profile-podcast-label">{label}</p>
    <div className="profile-podcast-title-row">
      <h2 id="profile-podcast-title">{title}</h2>
      <button type="button" className="profile-podcast-toggle" aria-controls="profile-podcast-description"
        aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <span aria-hidden="true">{expanded ? '−' : '+'}</span> {detailsLabel}
      </button>
    </div>
    <p id="profile-podcast-description" className="profile-podcast-copy" hidden={!expanded}>{copy}</p>
  </header>;
}

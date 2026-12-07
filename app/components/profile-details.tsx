'use client';

import { useLayoutEffect, useRef, type ReactNode } from 'react';

export function ProfileDetails({ children }: { children: ReactNode }) {
  const container = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!container.current) return;

    const columns = Array.from(container.current.querySelectorAll('.profile-chapters'), column =>
      Array.from(column.querySelectorAll<HTMLButtonElement>('.profile-chapter-head button')),
    );
    const [story, experience] = columns;
    const pairs = story.slice(0, experience.length).map((button, index) => [button, experience[index]]);

    // Match only the title areas so expanded content can grow within its own column.
    const alignTitles = () => {
      const heights = pairs.map(pair => Math.max(...pair.map(button => button.getBoundingClientRect().height)));
      pairs.forEach((pair, index) => {
        for (const button of pair) button.parentElement!.style.minHeight = `${heights[index]}px`;
      });
    };

    alignTitles();
    const observer = new ResizeObserver(alignTitles);
    for (const button of pairs.flat()) observer.observe(button);
    return () => observer.disconnect();
  }, []);

  return <div className="profile-details" ref={container}>{children}</div>;
}

'use client';

import { ReactNode, useLayoutEffect, useRef } from 'react';

/**
 * A wrapped paragraph keeps the full column width even when its lines end
 * short, so a centred block drifts left. This narrows the box to its longest
 * line after wrapping, at every width and in every language.
 */
export function FitToLines({ className, minWidth = 641, children }: { className?: string; minWidth?: number; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;
    const query = window.matchMedia(`(min-width: ${minWidth}px)`);
    let frame = 0;
    const fit = () => {
      box.style.width = '';
      if (!query.matches) return;
      const left = box.getBoundingClientRect().left;
      let right = left;
      // Measure the text itself: element boxes span the whole column.
      const range = document.createRange();
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      for (let node = walker.nextNode(); node; node = walker.nextNode()) {
        if (!node.textContent?.trim()) continue;
        range.selectNodeContents(node);
        for (const rect of range.getClientRects()) right = Math.max(right, rect.right);
      }
      box.style.width = `${Math.ceil(right - left) + 1}px`;
    };
    const schedule = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(fit); };
    fit();
    // Fonts can finish loading after the first measure and change line lengths.
    void document.fonts?.ready.then(schedule);
    window.addEventListener('resize', schedule);
    query.addEventListener('change', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', schedule);
      query.removeEventListener('change', schedule);
    };
  }, [minWidth]);

  return <div ref={ref} className={className}>{children}</div>;
}

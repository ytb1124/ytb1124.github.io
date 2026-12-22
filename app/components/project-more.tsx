import type { ReactNode } from 'react';

/** A folded detail section. Its text stays in the HTML and opens without JavaScript. */
export function ProjectMore({ id, title, className, children }: { id?: string; title: string; className?: string; children: ReactNode }) {
  return <details className={`project-more${className ? ` ${className}` : ''}`} id={id}>
    <summary><h2>{title}</h2></summary>
    <div className="project-more-body">{children}</div>
  </details>;
}

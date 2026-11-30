import type { getSelectedWriting } from '../data/writing';

type Publication = ReturnType<typeof getSelectedWriting>[number];

export function WritingCitation({ publication }: { publication: Publication }) {
  const { author, year, title, citation, lang } = publication;

  return <p className="writing-citation" lang={lang}>
    <strong>{author}</strong>{` (${year}). `}
    {publication.href ? <a href={publication.href} target="_blank" rel="noopener noreferrer">{title}</a> : title}
    {`. ${citation}`}
  </p>;
}

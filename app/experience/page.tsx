import { localizedPath, type Locale } from '../data/site';

export const dynamic = 'force-static';

export default function ExperiencePage({ locale = 'en' as Locale }: { locale?: Locale }) {
  const target = localizedPath(locale, '/profile#experience');
  // Keep the old URL usable in the static export as well as in development.
  return <>
    <meta httpEquiv="refresh" content={`0;url=${target}`}/>
    <main lang={locale}><a href={target}>{locale === 'ko' ? '소개에서 경력 보기' : 'View Experience on About'}</a></main>
  </>;
}

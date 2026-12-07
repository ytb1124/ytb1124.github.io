import { PageIntro } from '../components/page-intro';
import { PageShell } from '../components/site';
import { SelectedWriting } from '../components/selected-writing';

export const dynamic = 'force-static';

export default function PublicationsPage({ locale = 'en' as const }: { locale?: 'en' | 'ko' }) {
  const ko = locale === 'ko';
  return <PageShell locale={locale} path="/publications">
    <div className="publications-overview overview-page">
      <PageIntro title={ko ? '논문과 발표' : 'Publications'} />
      <SelectedWriting locale={locale} />
    </div>
  </PageShell>;
}

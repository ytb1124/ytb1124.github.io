import type { VisitAction } from '../../lib/portfolio-visits';

const reportTitles: Record<string, string> = {
  'l-isa-report': 'L-ISA 보고서',
  'sound-xr-report': 'Sound XR 보고서',
  'corrective-ir-paper': 'Corrective IR 논문',
  'corrective-ir-technical-report': 'Corrective IR 기술 보고서',
  'stage-sound-article': 'Stage Sound 기고문',
  'room-correction-paper': 'Room Correction 논문',
  'multichannel-report': 'Multichannel 보고서',
  'wan-report': 'WAN 보고서',
  'afc-report': 'Sound xR Image 보고서',
};

type Activity = Pick<VisitAction, 'label' | 'path' | 'pageTitle' | 'target'>;

function reportLink(path: string) {
  const slug = /^\/go\/([^/#?]+)\/?(?:[#?]|$)/.exec(path)?.[1];
  if (!slug) return null;
  const korean = slug.endsWith('-ko');
  const title = reportTitles[korean ? slug.slice(0, -3) : slug];
  return title ? { title, language: korean ? '한국어' : '영어' } : null;
}

export function activityLabel({ label, path, target }: Activity) {
  return (reportLink(path) ?? reportLink(target))?.title ?? label.replace(/^CV · /, '');
}

export function pageLanguage(path: string) {
  if (!path.startsWith('/') || path.startsWith('/go/')) return null;
  return /^\/ko(?:\/|$)/.test(path) ? '한국어' : '영어';
}

export function ActivityDetails({ activity, pageView = false }: { activity: Activity; pageView?: boolean }) {
  const { path, pageTitle, target } = activity;
  const language = pageLanguage(path);
  const report = reportLink(path) ?? reportLink(target);
  const file = target.split('#', 1)[0];
  const documentLanguage = report?.language ?? (file.startsWith('/reports/')
    ? file.endsWith('-ko.pdf') ? '한국어' : /(?:-en|-author-translation)\.pdf$/.test(file) ? '영어' : null
    : null);
  const page = language
    ? [pageView || !pageTitle ? path : pageTitle, `페이지 ${language}`].join(' · ')
    : path;

  return <>
    <small title={path}>{page}</small>
    {(target || documentLanguage) && <small title={target}>
      {[target, documentLanguage && `문서 ${documentLanguage}`].filter(Boolean).join(' · ')}
    </small>}
  </>;
}

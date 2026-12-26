import type { VisitOrigin } from '../../lib/portfolio-visits';

const countryNames = new Intl.DisplayNames('ko', { type: 'region' });

export function visitLocation(country: string | null, region: string | null) {
  return [country && (countryNames.of(country) ?? country), region].filter(Boolean).join(' · ');
}

export function visitOrigin({ referrerSite, referrerPage, network }: VisitOrigin) {
  const from = [referrerSite, referrerPage].filter(Boolean).join(' → ');
  return [from && `경로 ${from}`, network && `통신사 ${network}`].filter(Boolean).join(' · ');
}

export function visitAutomationLabel(automation: string | null) {
  if (!automation) return null;
  if (automation === 'automated') return '봇 추정';
  if (automation === 'hosting') return '클라우드·VPN';
  return `봇 · ${automation}`;
}

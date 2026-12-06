const countryNames = new Intl.DisplayNames('ko', { type: 'region' });

export function visitLocation(country: string | null, region: string | null) {
  return [country && (countryNames.of(country) ?? country), region].filter(Boolean).join(' · ');
}

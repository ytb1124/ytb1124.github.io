import type { Locale } from '../data/site';
import goLinks from '../../content/go-links.json';

// Seat selection from Section 2.3, distances and C20 from Table 1, and ratings from Table 2.
const seats = [
  { id: 'PR', distance: '0 m', c20: 'reference', change: '+7.3' },
  { id: 'P08', distance: '5.2 m', c20: 'lower', change: '+7.2' },
  { id: 'P04', distance: '2.8 m', c20: 'higher', change: '−2.5' },
  { id: 'P05', distance: '4.9 m', c20: 'higher', change: '−11.1' },
] as const;

const copy = {
  en: {
    heading: 'Where did the correction help?',
    seat: 'Seat',
    distance: 'Distance from PR',
    c20: 'C20 vs. PR',
    average: 'Mean change (points)',
    relativeC20: { reference: 'Reference', lower: 'Lower', higher: 'Higher' },
    reference: 'PR is the center seat used to tune the filter.',
    pair: 'P08 and P04 had similar reverberation times and different C20 values. P05 was expected to benefit least.',
    source: 'Ratings by excerpt in the manuscript (Table 2)',
  },
  ko: {
    heading: '어느 좌석에서 보정 효과가 있었을까?',
    seat: '좌석',
    distance: 'PR까지 거리',
    c20: 'PR 대비 C20',
    average: '평균 변화(점)',
    relativeC20: { reference: '기준', lower: '낮음', higher: '높음' },
    reference: 'PR은 보정 필터를 맞춘 중앙 기준석입니다.',
    pair: 'P08과 P04는 잔향 시간이 비슷하고 C20이 달라 함께 비교했습니다. P05는 보정 효과가 가장 적을 것으로 예상한 좌석입니다.',
    source: '원고에서 음원별 점수 보기(표 2)',
  },
};

export function RoomListeningResults({ locale, description }: {
  locale: Locale;
  description: string[];
}) {
  const t = copy[locale];
  return <section className="listening-results" aria-labelledby="listening-results-title">
    <div className="listening-results-content">
      <h2 id="listening-results-title">{t.heading}</h2>
      <div className="listening-results-notes">{description.map(line => <p key={line}>{line}</p>)}</div>
      <table aria-labelledby="listening-results-title" aria-describedby="listening-seat-reference">
        <thead><tr>
          <th scope="col">{t.seat}</th><th scope="col">{t.distance}</th><th scope="col">{t.c20}</th><th scope="col">{t.average}</th>
        </tr></thead>
        <tbody>{seats.map(({ id, distance, c20, change }) => <tr key={id}>
          <th scope="row">{id}</th>
          <td>{distance}</td>
          <td>{t.relativeC20[c20]}</td>
          <td>{change}</td>
        </tr>)}</tbody>
      </table>
      <p className="listening-pair-note" id="listening-seat-reference">{t.reference} {t.pair}</p>
      <a className="text-link listening-source" href={goLinks['room-correction-paper'] + '#page=3'}
        target="_blank" rel="noopener noreferrer">{t.source} ↗</a>
    </div>
  </section>;
}

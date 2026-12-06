import type { Locale } from '../data/site';
import goLinks from '../../content/go-links.json';

// Seat selection from Section 2.3, distances and C20 from Table 1, and ratings from Table 2.
const seats = [
  { id: 'PR', change: '+7.3', role: { en: 'center seat used to tune the filter', ko: '보정 기준이 된 중앙 좌석' } },
  { id: 'P08', change: '+7.2', role: { en: '5.2 m from center, lower C20 than at PR', ko: '중앙에서 5.2 m, C20은 기준석(PR)보다 낮음' } },
  { id: 'P04', change: '−2.5', role: { en: '2.8 m from center, higher C20 than at PR', ko: '중앙에서 2.8 m, C20은 기준석(PR)보다 높음' } },
  { id: 'P05', change: '−11.1', role: { en: '4.9 m from center, higher C20 than at PR', ko: '중앙에서 4.9 m, C20은 기준석(PR)보다 높음' } },
];

const copy = {
  en: {
    heading: 'Where did the correction help?',
    seat: 'Seat',
    average: 'Mean change (points)',
    pair: 'P08 and P04 had similar reverberation times and different C20 values. P05 was expected to benefit least.',
    source: 'Ratings by excerpt in the manuscript (Table 2)',
  },
  ko: {
    heading: '어느 좌석에서 보정 효과가 있었을까?',
    seat: '좌석',
    average: '평균 변화(점)',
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
    <h2 id="listening-results-title">{t.heading}</h2>
    <div className="listening-results-notes">{description.map(line => <p key={line}>{line}</p>)}</div>
    <table>
      <thead><tr><th scope="col">{t.seat}</th><th scope="col">{t.average}</th></tr></thead>
      <tbody>{seats.map(({ id, role, change }) => <tr key={id}>
        <th scope="row">{id} <span className="listening-seat-note">({role[locale]})</span></th>
        <td>{change}</td>
      </tr>)}</tbody>
    </table>
    <p className="listening-pair-note">{t.pair}</p>
    <a className="text-link listening-source" href={goLinks['room-correction-paper'] + '#page=3'}
      target="_blank" rel="noopener noreferrer">{t.source} ↗</a>
  </section>;
}

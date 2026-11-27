import type { Locale } from '../data/site';
import { PortfolioImage } from './portfolio-image';

// Table 2 of the manuscript. Each change is corrected minus uncorrected.
const excerptChanges = [
  { seat: 'C', values: [-7.6, 22.2, 7.4, 7.3] },
  { seat: 'P08', values: [1.1, 5.4, 15.0, 7.2] },
  { seat: 'P04', values: [-8.1, -8.3, 8.9, -2.5] },
  { seat: 'P05', values: [-12.6, -5.8, -14.8, -11.1] },
];

const copy = {
  en: {
    heading: 'How similar did each seat sound to the target hall?',
    alt: 'Mean similarity before and after correction, out of 100. C: 60.1 to 67.4. P08: 59.9 to 67.1. P04: 66.3 to 63.8. P05: 56.1 to 45.0.',
    details: 'See ratings by excerpt',
    caption: 'Table 2. Mean change in similarity rating (corrected minus uncorrected), in points.',
    columns: ['Seat', 'Speech', 'Bongos', 'Orchestra', 'Mean'],
    finding: 'All three excerpts sounded closer to the target at P08 and less similar at P05. At P04, ratings rose only for the orchestra. The three off-center means followed the order predicted from each seat’s early-to-late sound energy ratio.',
    source: 'Table in the manuscript',
  },
  ko: {
    heading: '좌석별로 목표 공연장과 얼마나 비슷하게 들렸을까?',
    alt: '100점 만점의 평균 유사도. 보정 전과 후 순서로, 중앙 C는 60.1점에서 67.4점, P08은 59.9점에서 67.1점, P04는 66.3점에서 63.8점, P05는 56.1점에서 45.0점입니다.',
    details: '음원별 결과 보기',
    caption: '원고 표 2. 음원별 평균 유사도 변화(보정 후 점수 − 보정 전 점수). 단위는 점.',
    columns: ['좌석', '음성', '봉고', '관현악', '평균'],
    finding: 'P08에서는 세 음원 모두 목표 공연장에 더 가깝게 들렸고 P05에서는 모두 유사도가 낮아졌습니다. P04에서는 관현악만 점수가 올랐습니다. 중앙 밖 세 좌석의 평균 변화 순서는 초기음·후기음 에너지 비율로 예상한 순서와 같았습니다.',
    source: '원고에서 표 보기',
  },
};

export function RoomListeningResults({ locale, description, paper }: {
  locale: Locale;
  description: string[];
  paper?: string;
}) {
  const t = copy[locale];
  const src = `/images/room-correction/listener-similarity-${locale}.png`;
  return <section className="listening-results" aria-labelledby="listening-results-title">
    <h2 id="listening-results-title">{t.heading}</h2>
    <figure>
      <a href={src} target="_blank" rel="noopener noreferrer">
        <PortfolioImage src={src} alt={t.alt} width={1199} height={704} sizes="(max-width: 760px) 92vw, 700px" />
      </a>
      <figcaption>{description.map(line => <p key={line}>{line}</p>)}</figcaption>
    </figure>
    <details>
      <summary>{t.details}</summary>
      <table>
        <caption>{t.caption}</caption>
        <thead><tr>{t.columns.map(label => <th key={label} scope="col">{label}</th>)}</tr></thead>
        <tbody>{excerptChanges.map(({ seat, values }) => <tr key={seat}>
          <th scope="row">{seat}</th>
          {values.map((value, index) => <td key={index}>{value > 0 ? '+' : '−'}{Math.abs(value).toFixed(1)}</td>)}
        </tr>)}</tbody>
      </table>
      <p>{t.finding}</p>
      {paper && <a className="text-link" href={paper + '#page=2'} target="_blank" rel="noopener noreferrer">{t.source} ↗</a>}
    </details>
  </section>;
}

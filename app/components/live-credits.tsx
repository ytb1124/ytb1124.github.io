'use client';

import { useState } from 'react';
import { PortfolioImage } from './portfolio-image';
import { activities, type Activity } from '../data/activities';
import type { Locale } from '../data/site';

const koreanEventTypes: Record<string, string> = {
  'Artist Showcase': '아티스트 쇼케이스', 'Awards Event': '시상식', 'Broadcast & Recording Production': '방송·레코딩 제작',
  'Camp & Community Program': '캠프·커뮤니티 프로그램', 'Church Event': '교회 행사', 'Church Retreat': '교회 수련회',
  'Closing Ceremony': '폐막식', 'Community Concert': '커뮤니티 공연', Concert: '콘서트', Conference: '컨퍼런스', Convention: '컨벤션',
  'Corporate & Foundation Event': '기업·재단 행사', 'Creative Industry Conference': '크리에이티브 산업 컨퍼런스', 'Drone Light Show': '드론 라이트 쇼',
  'English Speech Competition': '영어 말하기 대회', 'Fair & Exhibition': '박람회·전시', 'Fan Meeting': '팬미팅', Festival: '페스티벌',
  'Film & Community Event': '영화·커뮤니티 행사', 'Forum & Talk': '포럼·토크', 'House of Worship Audio': '예배 공간 음향',
  'Live Performance': '라이브 공연', 'Marathon & Music Festival': '마라톤·음악 축제', 'Musical Production': '뮤지컬 공연',
  'Outdoor Live Performance': '야외 라이브 공연', 'School & Community Performance': '학교·지역 공연', 'Sound System Tuning': '음향 시스템 튜닝',
  'Theater Production': '연극 공연', 'University Sports Event': '대학 스포츠 행사', 'Vehicle Launch Event': '신차 발표회', 'Worship Service': '예배',
};

const formats = {
  church: { en: 'Church', ko: '교회' },
  concert: { en: 'Concert', ko: '콘서트' },
  event: { en: 'Event', ko: '행사' },
  festival: { en: 'Festival', ko: '페스티벌' },
  stage: { en: 'Stage performance', ko: '무대 공연' },
  recording: { en: 'Broadcast & recording', ko: '방송·녹음' },
};

const roles: Record<Activity['role'], Record<Locale, string>> = {
  'Mixing Engineer': { en: 'Mixing', ko: '믹싱' },
  Technician: { en: 'Technician', ko: '테크니션' },
  'System Engineer': { en: 'System engineering', ko: '시스템 엔지니어링' },
  '애매함!': { en: 'Crew', ko: '스태프' },
};

type Format = keyof typeof formats;
const eventFormats: Record<string, Format | undefined> = {
  'Church Retreat': 'church', 'Church Event': 'church', 'House of Worship Audio': 'church', 'Worship Service': 'church',
  Concert: 'concert', 'Community Concert': 'concert', 'Live Performance': 'concert', 'Outdoor Live Performance': 'concert', 'Artist Showcase': 'concert',
  Festival: 'festival', 'Marathon & Music Festival': 'festival',
  'Theater Production': 'stage', 'Musical Production': 'stage', 'School & Community Performance': 'stage',
  'Broadcast & Recording Production': 'recording',
};
function getFormats(item: Activity): Format[] {
  const labels = new Set<Format>();
  if (/교회|예배|워십|군선교/.test(item.title)) labels.add('church');
  if (/화요콘서트/.test(item.title)) labels.add('concert');
  const format = eventFormats[item.eventType];
  if (format) labels.add(format);
  if (!labels.size) labels.add('event');
  return [...labels];
}
const credits = [...activities]
  .sort((a, b) => (a.featuredRank ?? Number.MAX_SAFE_INTEGER) - (b.featuredRank ?? Number.MAX_SAFE_INTEGER))
  .map(item => ({ ...item, formats: getFormats(item) }));
const availableRoles = (Object.keys(roles) as Activity['role'][]).filter(role => credits.some(item => item.role === role));
const pageSize = 12;
const initialFilters = { format: null, role: null, limit: pageSize };

export function LiveCredits({locale}:{locale:Locale}) {
  const ko = locale === 'ko';
  const [{ format, role, limit }, setFilters] = useState<{ format: Format | null; role: Activity['role'] | null; limit: number }>(initialFilters);
  const matching = credits.filter(item => (!format || item.formats.includes(format)) && (!role || item.role === role));
  const visible = matching.slice(0, limit);
  const remaining = matching.length - visible.length;
  return <>
    <div className="credits-filters">
      <fieldset><legend>{ko ? '공연 종류' : 'Event type'}</legend>
        <div><button type="button" aria-pressed={!format} onClick={() => setFilters({ format: null, role, limit: pageSize })}>{ko ? '전체' : 'All'}</button>
        {(Object.keys(formats) as Format[]).map(key => <button type="button" key={key} aria-pressed={format === key} onClick={() => setFilters({ format: format === key ? null : key, role, limit: pageSize })}>{formats[key][locale]}</button>)}</div>
      </fieldset>
      <fieldset><legend>{ko ? '맡은 역할' : 'Role'}</legend>
        <div><button type="button" aria-pressed={!role} onClick={() => setFilters({ format, role: null, limit: pageSize })}>{ko ? '전체' : 'All'}</button>
        {availableRoles.map(key => <button type="button" key={key} aria-pressed={role === key} onClick={() => setFilters({ format, role: role === key ? null : key, limit: pageSize })}>{roles[key][locale]}</button>)}</div>
      </fieldset>
    </div>
    <p className={visible.length ? 'sr-only' : undefined} role="status">{visible.length
      ? ko ? `공연 기록 ${visible.length}건 표시` : `${visible.length} ${visible.length === 1 ? 'credit shown' : 'credits shown'}`
      : ko ? '선택한 조건에 맞는 공연 기록이 없습니다.' : 'No credits match these filters.'}</p>
    {!visible.length && <button className="credit-reset" type="button" onClick={() => setFilters(initialFilters)}>{ko ? '필터 초기화' : 'Clear filters'}</button>}
    <div className="activity-gallery credits-gallery" aria-label={ko ? '공연 참여 기록' : 'Live sound credits'}>
    {visible.map(item => <article className="activity-card" key={item.id}>
      <div className="activity-media">{item.image ? <PortfolioImage src={item.image} alt="" width={600} height={450} sizes="auto, (max-width: 760px) 30vw, 360px"/> : <div className="activity-placeholder" aria-hidden="true">♪</div>}</div>
      <div className="activity-meta">
        <div className="activity-title-group">
          <h3>{ko ? item.title : item.englishTitle}</h3>
          <span>{ko ? koreanEventTypes[item.eventType] ?? item.eventType : item.eventType} · {item.year}</span>
        </div>
      </div>
      <ul className="credit-tags">{item.formats.map(key => <li key={key}>{formats[key][locale]}</li>)}<li>{roles[item.role]?.[locale] ?? item.role}</li></ul>
    </article>)}
    </div>
    {remaining > 0 && <button className="credits-more" type="button" onClick={() => setFilters({ format, role, limit: limit + pageSize })}>
      {ko ? `공연 기록 ${Math.min(remaining, pageSize)}건 더 보기` : `Show ${Math.min(remaining, pageSize)} more credits`}
    </button>}
  </>;
}

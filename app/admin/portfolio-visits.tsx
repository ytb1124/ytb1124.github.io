'use client';

import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_API, portfolioEntrySlugs, visitSourceName, isGeneralVisit, VISIT_EXCLUSION_KEY, UNATTRIBUTED_SCHOOL_FILTER, VISITS_VISIBLE_SINCE, type PageEngagement, type VisitSource, type SchoolLinkClicks, type SchoolVisitSummary, type Visit, type VisitPage } from '../../lib/portfolio-visits';
import { PortfolioClickTimeline } from './portfolio-click-timeline';
import { visitAutomationLabel, visitLocation, visitOrigin } from './visit-location';
import { ActivityDetails, activityLabel, pageLanguage } from './visit-activity';

const sourceOptions = [
  ...portfolioEntrySlugs.map(key => ({ key, name: visitSourceName(key), school: key })),
  { key: UNATTRIBUTED_SCHOOL_FILTER, name: '일반 방문·미상', school: null },
];
const visibleLinkCount = 3;
const views = [
  { key: 'clicks', name: '클릭 내역' },
  { key: 'summary', name: '유입별 요약' },
  { key: 'visits', name: '방문·클릭 상세' },
] as const;

const time = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const date = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'short', day: 'numeric',
});
const detailTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

function visitName(visit: Visit) {
  return visit.school ? visitSourceName(visit.school) : isGeneralVisit(visit) ? '일반 방문' : '학교 미상';
}

function isCvLinkVisit(visit: Visit) {
  return visit.entryPath?.startsWith('/go/') ?? false;
}

function visibleActivityTime(visit: Visit) {
  if (visit.startedAt >= VISITS_VISIBLE_SINCE) return visit.startedAt;
  return visit.actions.reduce((first, action) => Math.min(first, action.at), visit.actions[0]?.at ?? VISITS_VISIBLE_SINCE);
}

function latestSchoolActivity(summary: SchoolVisitSummary) {
  if (summary.latestKind === 'visit') return summary.latestLabel ? `사이트 방문 · ${summary.latestLabel}` : '사이트 방문';
  return `${summary.latestLabel} ${summary.latestKind === 'click' ? '클릭' : '열람'}`;
}

function LinkClickList({ links }: { links: SchoolLinkClicks[] }) {
  return <ul className="admin-school-link-list">
    {links.map(link => <li key={JSON.stringify([link.target, link.label])}>
      <span title={link.target}>{link.label}</span><b>{link.clicks}회</b>
    </li>)}
  </ul>;
}

function VisitEngagement({ pages }: { pages: PageEngagement[] }) {
  return <section className="admin-visit-engagement" aria-label="오래 본 페이지">
    <h4>오래 본 페이지</h4>
    <ul>{pages.map(page => {
      const seconds = Math.round(page.activeMs / 1000);
      const duration = seconds < 1 ? '1초 미만' : seconds < 60 ? `${seconds}초` : `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;
      return <li key={page.path}>
        <span title={page.path}>{page.pageTitle} <small>{pageLanguage(page.path)}</small></span>
        <span>활성 체류 {duration} · 스크롤 {page.scrollDepth}%</span>
      </li>;
    })}</ul>
  </section>;
}

async function fetchVisits(school: VisitSource | '', options: {
  before?: number; signal?: AbortSignal; summary?: boolean; engagement?: boolean;
} = {}): Promise<VisitPage> {
  const url = new URL('/portfolio-visits', PORTFOLIO_API);
  if (school) url.searchParams.set('school', school);
  if (options.before) url.searchParams.set('before', String(options.before));
  if (options.summary) url.searchParams.set('summary', '1');
  if (options.engagement) url.searchParams.set('engagement', '1');
  const response = await fetch(url, { credentials: 'include', signal: options.signal });
  if (!response.ok) throw new Error('방문 기록을 불러오지 못했습니다.');
  return response.json();
}

export function PortfolioVisits({ active, open }: { active: boolean; open: () => void }) {
  const latestId = useRef<number | null>(null);
  const [view, setView] = useState<(typeof views)[number]['key']>('clicks');
  const [school, setSchool] = useState<VisitSource | ''>('');
  const [schoolSummaries, setSchoolSummaries] = useState<SchoolVisitSummary[] | null>(null);
  const [recent, setRecent] = useState<VisitPage | null>(null);
  const [older, setOlder] = useState<VisitPage | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [permission, setPermission] = useState<NotificationPermission | 'unavailable'>('unavailable');
  const [excluded, setExcluded] = useState(false);
  const openPanel = useRef(open);
  openPanel.current = open;

  useEffect(() => {
    if ('Notification' in window) setPermission(Notification.permission);
    // This panel only renders after signing in, so the browser is the owner's.
    // Leave it out of the history unless they turned that off here.
    try {
      const saved = localStorage.getItem(VISIT_EXCLUSION_KEY);
      if (saved === null) localStorage.setItem(VISIT_EXCLUSION_KEY, 'on');
      setExcluded(saved !== 'off');
    } catch { /* Without storage this browser is recorded like any other. */ }
  }, []);

  function changeExclusion(next: boolean) {
    try {
      localStorage.setItem(VISIT_EXCLUSION_KEY, next ? 'on' : 'off');
      setExcluded(next);
    } catch {
      setError('이 브라우저에는 설정을 저장할 수 없습니다.');
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;

    async function refresh() {
      try {
        const details = active && view === 'visits';
        const { signal } = controller;
        const all = await fetchVisits('', { signal, summary: active && view === 'summary', engagement: details && !school });
        if (controller.signal.aborted) return;
        if (all.schoolSummaries) setSchoolSummaries(all.schoolSummaries);
        const previousId = latestId.current;
        // General visits are listed without a notice.
        const fresh = previousId === null ? [] : all.visits.filter(visit => visit.id > previousId && !isGeneralVisit(visit));
        const newest = fresh[0];
        if (newest) {
          const count = fresh.length;
          const message = count === 1
            ? `${time.format(visibleActivityTime(newest))} ${visitName(newest)} · ${isCvLinkVisit(newest) ? '자료 링크 클릭' : newest.startedAt >= VISITS_VISIBLE_SINCE ? '새 사이트 방문' : '사이트 활동'}${newest.ref ? ` · ref=${newest.ref}` : ''}`
            : `포트폴리오 새 활동 ${count}건`;
          setNotice(message);
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              const notification = new Notification('포트폴리오 방문', { body: message, tag: 'portfolio-visit' });
              notification.onclick = () => { window.focus(); openPanel.current(); notification.close(); };
            } catch { /* The admin banner is also available on mobile browsers. */ }
          }
        }
        latestId.current = Math.max(previousId ?? 0, all.visits[0]?.id ?? 0);
        const page = details && school ? await fetchVisits(school, { signal, engagement: true }) : all;
        if (!controller.signal.aborted) {
          setRecent(page);
          setError('');
        }
      } catch {
        if (!controller.signal.aborted) setError('방문 기록을 불러오지 못했습니다.');
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(refresh, 15_000);
      }
    }

    void refresh();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [active, school, view]);

  function selectView(next: (typeof views)[number]['key']) {
    if (next === view) return;
    setRecent(null);
    setOlder(null);
    setView(next);
  }

  function selectSchool(next: VisitSource | '') {
    if (next === school) return;
    setSchool(next);
    setRecent(null);
    setOlder(null);
  }

  const visibleVisits = new Map<number, Visit>();
  const selectedSchool = school === UNATTRIBUTED_SCHOOL_FILTER ? null : school;
  for (const visit of [...(recent?.visits ?? []), ...(older?.visits ?? [])]) {
    if (!visibleVisits.has(visit.id) && (!school || visit.school === selectedSchool)) visibleVisits.set(visit.id, visit);
  }
  const nextBefore = older ? older.nextBefore : recent?.nextBefore;

  async function loadOlder() {
    if (!nextBefore) return;
    setLoadingOlder(true);
    try {
      const page = await fetchVisits(school, { before: nextBefore, engagement: true });
      setOlder({ visits: [...visibleVisits.values(), ...page.visits], nextBefore: page.nextBefore });
      setError('');
    } catch {
      setError('이전 방문을 불러오지 못했습니다.');
    } finally {
      setLoadingOlder(false);
    }
  }

  return <>
    {notice && <div className="admin-message admin-visit-notice" role="status">
      <span>{notice}</span>
      <div>
        {!active && <button type="button" className="secondary" onClick={open}>기록 보기</button>}
        <button type="button" className="secondary" onClick={() => setNotice('')}>닫기</button>
      </div>
    </div>}
    {active && <section className="admin-panel">
      <div className="admin-title-row admin-visit-toolbar">
        <h2>포트폴리오 방문 기록</h2>
        <label className="admin-field"><span id="visit-school-label">학교·공유 링크</span>
          <select aria-labelledby="visit-school-label" value={school} disabled={loadingOlder} onChange={event => selectSchool(event.target.value)}>
            <option value="">전체 방문</option>
            {sourceOptions.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
      </div>
      <div className="admin-visit-settings">
        <span>{date.format(VISITS_VISIBLE_SINCE)} {detailTime.format(VISITS_VISIBLE_SINCE)}부터 · 한국시간 · 15초마다 갱신</span>
        <label className="admin-visit-exclusion">
          <input type="checkbox" checked={excluded} onChange={event => changeExclusion(event.target.checked)} />
          이 브라우저의 방문은 기록하지 않기
        </label>
        {permission === 'default' && <button type="button" className="secondary" onClick={async () => {
          try { setPermission(await Notification.requestPermission()); } catch { setPermission('unavailable'); }
        }}>브라우저 알림 켜기</button>}
        {permission === 'granted' && <span>관리자 페이지를 열어두면 브라우저 알림이 와요.</span>}
      </div>
      <nav className="admin-visit-views" aria-label="방문 기록 보기">
        {views.map(({ key, name }) => <button key={key} type="button" className="secondary"
          aria-pressed={view === key} disabled={loadingOlder} onClick={() => selectView(key)}>{name}</button>)}
      </nav>
      {view === 'clicks' && <PortfolioClickTimeline school={school} />}
      {view === 'summary' && error && <p role="status">{error}</p>}
      {view === 'summary' && !error && !schoolSummaries && <p role="status">유입별 요약을 불러오는 중입니다.</p>}
      {view === 'summary' && schoolSummaries && <section className="admin-school-overview" aria-labelledby="school-overview-heading">
        <h3 id="school-overview-heading">유입별 요약</h3>
        <p className="admin-school-count-note">/go/ 짧은 주소로 자료를 연 기록이에요. CV와 사이트의 자료 버튼이 모두 포함돼요.</p>
        <div className="admin-school-grid">
          {sourceOptions.map(({ key, name, school: group }) => {
            const summary = schoolSummaries.find(item => item.school === group);
            const links = summary?.links ?? [];
            const cvClicks = summary?.cvClicks ?? 0;
            const location = summary && visitLocation(summary.latestCountry, summary.latestRegion);
            return <article key={key} className="admin-school-card" data-selected={school === key}>
              <button type="button" className="admin-school-filter" aria-pressed={school === key}
                disabled={loadingOlder} onClick={() => {
                  selectSchool(key);
                  selectView('clicks');
                }}>
                <strong>{name}</strong>
                <span className="admin-school-counts">
                  <span>사이트 방문 <b>{summary?.visits ?? 0}</b></span>
                  <span>사이트 내 클릭 <b>{(summary?.clicks ?? 0) - cvClicks}</b></span>
                  <span>자료 링크 클릭 <b>{cvClicks}</b></span>
                </span>
                {summary ? <span className="admin-school-latest">
                  <time dateTime={new Date(summary.latestAt).toISOString()}>{date.format(summary.latestAt)} {time.format(summary.latestAt)}</time>
                  <span>{latestSchoolActivity(summary)}</span>
                  {location && <span>{location}</span>}
                </span> : <span className="admin-school-latest">기록 없음</span>}
              </button>
              {links.length > 0 && <div className="admin-school-links">
                <h4>링크별 클릭</h4>
                <LinkClickList links={links.slice(0, visibleLinkCount)} />
                {links.length > visibleLinkCount && <details>
                  <summary>링크 {links.length - visibleLinkCount}개 더 보기</summary>
                  <LinkClickList links={links.slice(visibleLinkCount)} />
                </details>}
              </div>}
            </article>;
          })}
        </div>
      </section>}
      {view === 'visits' && <>
      {error && <p role="status">{error}</p>}
      {!error && !recent && <p role="status">방문 기록을 불러오는 중입니다.</p>}
      {recent && !visibleVisits.size && <p>기록된 방문이 없습니다.</p>}
      {[...visibleVisits.values()].map(visit => {
        const cvLink = isCvLinkVisit(visit);
        const origin = visitOrigin(visit);
        const automation = visitAutomationLabel(visit.automation);
        const newVisit = visit.startedAt >= VISITS_VISIBLE_SINCE;
        const displayAt = visibleActivityTime(visit);
        const first = visit.actions[0];
        const hasEntryView = first?.kind === 'page' && first.path === visit.entryPath && first.at - visit.startedAt < 1000;
        const titles = new Map(visit.actions.filter(action => action.kind === 'page').map(action => [action.path, action.label]));
        return <details className="admin-card admin-visit-card" key={visit.id} open={visit.id === recent?.visits[0]?.id ? true : undefined}>
          <summary>
            <strong>
              {visitName(visit)}
              <span className="admin-visit-kind" data-kind={cvLink ? 'cv' : 'site'}>{cvLink ? '자료 링크 클릭' : newVisit ? '사이트 방문' : '사이트 활동'}</span>
              {automation && <span className="admin-visit-kind" data-kind="bot">{automation}</span>}
              {cvLink && <small>{visit.entryPath}</small>}
              {visit.ref && <small>ref={visit.ref}</small>}
              <small>{visitLocation(visit.country, visit.region) || '위치 미기록'}</small>
              {origin && <small>{origin}</small>}
            </strong>
            <span>{date.format(displayAt)} {detailTime.format(displayAt)} · 클릭 {visit.actions.filter(action => action.kind === 'click').length}회</span>
          </summary>
          {visit.engagement?.length ? <VisitEngagement pages={visit.engagement} /> : null}
          <ol>
            {!cvLink && newVisit && !hasEntryView && <li>
              <time dateTime={new Date(visit.startedAt).toISOString()}>{detailTime.format(visit.startedAt)}</time>
              <span>사이트 열기{visit.entryPath && <small>{visit.entryPath} · 페이지 {pageLanguage(visit.entryPath)}</small>}</span>
            </li>}
            {visit.actions.map(action => <li key={action.number}>
              <time dateTime={new Date(action.at).toISOString()}>{detailTime.format(action.at)}</time>
              <span>{activityLabel(action)} {action.kind === 'click' ? '클릭' : '열람'}
                <ActivityDetails activity={{ ...action, pageTitle: action.pageTitle ?? titles.get(action.path) }} pageView={action.kind === 'page'} />
              </span>
            </li>)}
          </ol>
        </details>;
      })}
      {nextBefore && <button type="button" className="secondary" disabled={loadingOlder} onClick={loadOlder}>이전 방문 보기</button>}
      </>}
    </section>}
  </>;
}

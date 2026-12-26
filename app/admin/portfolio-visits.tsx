'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GENERAL_VISITS_SINCE_DAY, PORTFOLIO_API, UNATTRIBUTED_SCHOOL_FILTER, VISIT_EXCLUSION_KEY, VISITS_VISIBLE_SINCE,
  isBotVisit, isGeneralVisit, isSchool, portfolioEntrySlugs, seoulDay, visitActiveMs, visitInstitution, visitReasons, visitSourceName,
  type PageEngagement, type SchoolVisitSummary, type Visit, type VisitOverview, type VisitPage, type VisitReason, type VisitSource,
} from '../../lib/portfolio-visits';
import { visitAutomationLabel, visitLocation, visitOrigin } from './visit-location';
import { ActivityDetails, activityLabel, isReport, pageLanguage, pageName } from './visit-activity';

const sources = portfolioEntrySlugs.map(key => ({ key: key as VisitSource, name: visitSourceName(key as VisitSource) }));
const hideBotsKey = 'taebin-admin-hide-bots';
const lastCheckKey = 'taebin-admin-last-check';
const sameCheckMs = 30 * 60_000;

const time = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const date = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'short', day: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' });
const dayLabel = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' });
const detailTime = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});

type LastCheck = { id: number; at: number };
type SavedCheck = { before: LastCheck | null; latest: LastCheck };

function readCheck(): SavedCheck | null {
  try {
    const saved = JSON.parse(localStorage.getItem(lastCheckKey) ?? 'null') as SavedCheck | null;
    return Number.isSafeInteger(saved?.latest?.id) ? saved : null;
  } catch {
    return null;
  }
}

/** The check to compare with. Reloading within half an hour still counts as the same check. */
function previousCheck() {
  const saved = readCheck();
  if (!saved) return null;
  return Date.now() - saved.latest.at > sameCheckMs ? saved.latest : saved.before;
}

function dayName(at: number) {
  const day = date.format(at);
  if (day === date.format(Date.now())) return `오늘 · ${shortDate.format(at)}`;
  if (day === date.format(Date.now() - 86_400_000)) return `어제 · ${shortDate.format(at)}`;
  return day;
}

function durationName(activeMs: number) {
  const seconds = Math.round(activeMs / 1000);
  return seconds < 1 ? '1초 미만' : seconds < 60 ? `${seconds}초` : `${Math.floor(seconds / 60)}분 ${seconds % 60}초`;
}

function isDirectLink(visit: Visit) {
  return visit.entryPath?.startsWith('/go/') ?? false;
}

function visibleActivityTime(visit: Visit) {
  if (visit.startedAt >= VISITS_VISIBLE_SINCE) return visit.startedAt;
  return visit.actions.reduce((first, action) => Math.min(first, action.at), visit.actions[0]?.at ?? VISITS_VISIBLE_SINCE);
}

/** The best answer to "who was it": the link they were given, then the network, then the place.
    A link can be passed on, so it is named as a link and not as the school. */
function visitName(visit: Visit) {
  if (visit.school) return isSchool(visit.school) ? `${visitSourceName(visit.school)} 링크` : visitSourceName(visit.school);
  if (visit.ref) return `ref=${visit.ref}`;
  return visitInstitution(visit) ?? (visitLocation(visit.country, visit.region) || '위치 미기록');
}

/** What they looked at, reports first because those matter most. */
function visitSeen(visit: Visit) {
  const reports = visit.actions.filter(action => action.kind === 'click' && isReport(action)).map(action => activityLabel(action));
  const pages = visit.actions.filter(action => action.kind === 'page').map(action => pageName(action.path, action.label));
  if (!isDirectLink(visit) && visit.entryPath) pages.unshift(pageName(visit.entryPath, visit.entryPath));
  // Links outside the reports have no page view of their own.
  if (isDirectLink(visit) && visit.actions[0] && !reports.length) reports.push(activityLabel(visit.actions[0]));
  const names = [...new Set([...reports, ...pages])];
  const shown = names.slice(0, 3).join(', ');
  return names.length > 3 ? `${shown} 외 ${names.length - 3}개` : shown;
}

// The card already shows the link name and the reading time.
const reasonNames: Partial<Record<VisitReason, string>> = { institution: '대학·연구기관', report: '논문·보고서 열람' };

function VisitEngagement({ pages }: { pages: PageEngagement[] }) {
  return <section className="admin-visit-engagement" aria-label="페이지별 본 시간">
    <h4>페이지별 본 시간</h4>
    <ul>{pages.map(page => <li key={page.path}>
      <span title={page.path}>{pageName(page.path, page.pageTitle)} <small>{pageLanguage(page.path)}</small></span>
      <span>{durationName(page.activeMs)} · 스크롤 {page.scrollDepth}%</span>
    </li>)}</ul>
  </section>;
}

function VisitCard({ visit, isNew, reasons = [], withDate = false }: { visit: Visit; isNew: boolean; reasons?: VisitReason[]; withDate?: boolean }) {
  const directLink = isDirectLink(visit);
  const automation = visitAutomationLabel(visit.automation);
  const startedInView = visit.startedAt >= VISITS_VISIBLE_SINCE;
  const at = visibleActivityTime(visit);
  const first = visit.actions[0];
  const hasEntryView = first?.kind === 'page' && first.path === visit.entryPath && first.at - visit.startedAt < 1000;
  const titles = new Map(visit.actions.filter(action => action.kind === 'page').map(action => [action.path, action.label]));
  const seen = [visitSeen(visit), visit.engagement?.length && `${durationName(visitActiveMs(visit))} 동안`].filter(Boolean).join(' · ');
  const name = visitName(visit);
  const place = visitLocation(visit.country, visit.region);
  const from = [place !== name && place, visitOrigin({ ...visit, network: visit.network === name ? null : visit.network })].filter(Boolean).join(' · ');

  return <details className="admin-card admin-visit-card">
    <summary>
      <span className="admin-visit-who">
        <strong>{name}</strong>
        {isNew && <span className="admin-visit-kind" data-kind="new">새 방문</span>}
        {directLink && <span className="admin-visit-kind" data-kind="cv">자료 링크</span>}
        {automation && <span className="admin-visit-kind" data-kind="bot">{automation}</span>}
        {reasons.filter(reason => reasonNames[reason]).map(reason => <span key={reason} className="admin-visit-kind" data-kind="site">{reasonNames[reason]}</span>)}
      </span>
      <time dateTime={new Date(at).toISOString()}>{withDate && `${shortDate.format(at)} `}{time.format(at)}</time>
      <span className="admin-visit-did">{seen}</span>
      {from && <small>{from}</small>}
    </summary>
    {visit.engagement?.length ? <VisitEngagement pages={visit.engagement} /> : null}
    <ol>
      {!directLink && startedInView && !hasEntryView && <li>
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
}

function StatCard({ label, value, detail, href }: { label: string; value: string; detail: string; href: string }) {
  return <button type="button" className="admin-stat" onClick={() => document.getElementById(href)?.scrollIntoView({ block: 'start' })}>
    <span>{label}</span><strong>{value}</strong><small>{detail}</small>
  </button>;
}

function Stats({ overview, check }: { overview: VisitOverview; check: LastCheck | null }) {
  const { fresh, week, daily, notable, notableCount, schoolSummaries } = overview;
  const today = daily.find(({ day }) => day === seoulDay(Date.now()))?.visits ?? 0;
  const opened = sources.filter(({ key }) => schoolSummaries.some(item => item.school === key)).length;
  return <div className="admin-stats">
    <StatCard href="visit-list" label="새 방문" value={fresh ? `${fresh.visits}` : '–'}
      detail={fresh && check ? `${shortDate.format(check.at)} ${time.format(check.at)} 확인 이후${fresh.bots ? `, 봇 ${fresh.bots}건 제외` : ''}` : '다음에 열 때부터 표시됩니다'} />
    <StatCard href="visit-list" label="최근 7일 방문" value={`${week.visits}`} detail={`오늘 ${today}건${week.bots ? `, 봇 ${week.bots}건 제외` : ''}`} />
    <StatCard href="visit-notable" label="눈여겨볼 방문" value={`${notableCount}`}
      detail={notable[0] ? `최근 30일, 마지막 ${shortDate.format(visibleActivityTime(notable[0]))}` : '최근 30일'} />
    <StatCard href="visit-sources" label="열어 본 링크" value={`${opened} / ${sources.length}`} detail="학교·공유 링크" />
  </div>;
}

function DailyVisits({ daily }: { daily: VisitOverview['daily'] }) {
  const [days, setDays] = useState<7 | 30>(7);
  const firstDay = seoulDay(VISITS_VISIBLE_SINCE);
  const rows = Array.from({ length: days }, (_, index) => {
    const at = Date.now() - (days - 1 - index) * 86_400_000;
    const found = daily.find(({ day }) => day === seoulDay(at));
    return { at, day: seoulDay(at), visits: found?.visits ?? 0, bots: found?.bots ?? 0 };
  }).filter(({ day }) => day >= firstDay);
  const total = rows.reduce((sum, row) => sum + row.visits, 0);
  const highest = Math.max(1, ...rows.map(row => row.visits));
  return <section className="admin-tile" aria-labelledby="daily-heading">
    <div className="admin-tile-heading">
      <h3 id="daily-heading">날짜별 방문</h3>
      <select aria-label="기간" value={days} onChange={event => setDays(event.target.value === '30' ? 30 : 7)}>
        <option value={7}>최근 7일</option><option value={30}>최근 30일</option>
      </select>
    </div>
    <ol className="admin-daily" data-dense={rows.length > 10} aria-label={`방문 ${total}건`}>
      {rows.map(({ at, day, visits, bots }, index) => <li key={day} tabIndex={0}
        aria-label={`${shortDate.format(at)} 방문 ${visits}건, 봇 ${bots}건`}>
        <span className="admin-daily-track">
          <span className="admin-daily-bar" style={{ height: `${visits / highest * 100}%` }}>{visits > 0 && <b>{visits}</b>}</span>
        </span>
        <small>{rows.length <= 10 || (rows.length - 1 - index) % 5 === 0 ? dayLabel.format(at) : ''}</small>
        <span className="admin-daily-tip" aria-hidden="true">{shortDate.format(at)}<br />방문 {visits}건{bots > 0 && <><br />봇 {bots}건</>}</span>
      </li>)}
    </ol>
    {rows[0] && rows[0].day < GENERAL_VISITS_SINCE_DAY && <p className="admin-visit-note">
      링크 없이 온 방문은 12월 27일부터 기록합니다. 그 전 날짜는 실제보다 적게 보입니다.
    </p>}
  </section>;
}

function SourceTile({ summaries, selected, onSelect }: { summaries: SchoolVisitSummary[]; selected: string; onSelect: (source: VisitSource) => void }) {
  const rows = sources.map(source => ({ ...source, summary: summaries.find(item => item.school === source.key) }))
    .sort((a, b) => (b.summary?.latestAt ?? 0) - (a.summary?.latestAt ?? 0));
  return <section id="visit-sources" className="admin-tile" aria-labelledby="source-heading">
    <div className="admin-tile-heading"><h3 id="source-heading">보낸 링크</h3></div>
    <ul className="admin-tile-rows">{rows.map(({ key, name, summary }) => {
      if (!summary) return <li key={key} className="admin-tile-row" data-quiet="true"><strong>{name}</strong><span>아직 안 열림</span></li>;
      const seen = [...new Set(summary.links.map(link => activityLabel({ label: link.label, path: '', target: link.target })))];
      return <li key={key}><button type="button" className="admin-tile-row" aria-pressed={selected === key} onClick={() => onSelect(key)}>
        <strong>{name}</strong>
        <span>{summary.visits + summary.cvClicks || 1}회 · {shortDate.format(summary.latestAt)}</span>
        <small>{seen.length ? `${seen.slice(0, 2).join(', ')}${seen.length > 2 ? ` 외 ${seen.length - 2}개` : ''}` : '열기만 하고 누른 것 없음'}</small>
      </button></li>;
    })}</ul>
  </section>;
}

function PopularTile({ popular }: { popular: VisitOverview['popular'] }) {
  return <section className="admin-tile" aria-labelledby="popular-heading">
    <div className="admin-tile-heading"><h3 id="popular-heading">많이 본 자료·페이지</h3><small>최근 30일</small></div>
    {popular.length ? <ul className="admin-tile-rows">{popular.map(({ path, label, visits }) => <li key={path} className="admin-tile-row">
      <strong title={path}>{pageName(path, activityLabel({ label, path, target: '' }))}</strong><span>{visits}건</span>
    </li>)}</ul> : <p className="admin-visit-note">아직 없습니다.</p>}
  </section>;
}

async function fetchAdmin<T>(path: string, params: Record<string, string | number | false | undefined>, signal?: AbortSignal): Promise<T> {
  const url = new URL(path, PORTFOLIO_API);
  for (const [key, value] of Object.entries(params)) if (value) url.searchParams.set(key, String(value));
  const response = await fetch(url, { credentials: 'include', signal });
  if (!response.ok) throw new Error('방문 기록을 불러오지 못했습니다.');
  return response.json();
}

function fetchVisits(school: string, hideBots: boolean, options: { before?: number; signal?: AbortSignal } = {}) {
  return fetchAdmin<VisitPage>('/portfolio-visits', { school, before: options.before, bots: hideBots && '0', engagement: 1 }, options.signal);
}

export function PortfolioVisits({ active, open }: { active: boolean; open: () => void }) {
  const latestId = useRef<number | null>(null);
  const list = useRef<HTMLElement>(null);
  const [check, setCheck] = useState<LastCheck | null>(null);
  const [school, setSchool] = useState<string>('');
  const [overview, setOverview] = useState<VisitOverview | null>(null);
  const [recent, setRecent] = useState<VisitPage | null>(null);
  const [older, setOlder] = useState<VisitPage | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [permission, setPermission] = useState<NotificationPermission | 'unavailable'>('unavailable');
  const [excluded, setExcluded] = useState(false);
  const [hideBots, setHideBots] = useState(true);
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
      setHideBots(localStorage.getItem(hideBotsKey) !== 'off');
    } catch { /* Without storage this browser is recorded like any other. */ }
  }, []);

  // Watch for new visits on every tab.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let timer: number;

    async function watch() {
      try {
        const { visits } = await fetchAdmin<VisitPage>('/portfolio-visits', {}, signal);
        const previousId = latestId.current;
        latestId.current = Math.max(previousId ?? 0, visits[0]?.id ?? 0);
        // General visits and crawlers are listed without a notice.
        const fresh = previousId === null ? [] : visits.filter(visit => visit.id > previousId && !isGeneralVisit(visit) && !isBotVisit(visit));
        if (fresh.length) {
          const message = fresh.length === 1
            ? `${time.format(visibleActivityTime(fresh[0]))} ${visitName(fresh[0])} · ${isDirectLink(fresh[0]) ? '자료 열기' : '새 사이트 방문'}`
            : `포트폴리오 새 방문 ${fresh.length}건`;
          setNotice(message);
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              const notification = new Notification('포트폴리오 방문', { body: message, tag: 'portfolio-visit' });
              notification.onclick = () => { window.focus(); openPanel.current(); notification.close(); };
            } catch { /* The admin banner is also available on mobile browsers. */ }
          }
        }
      } catch { /* The visit list reports connection problems. */ } finally {
        if (!signal.aborted) timer = window.setTimeout(watch, 15_000);
      }
    }

    void watch();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, []);

  useEffect(() => {
    if (!active) return;
    const controller = new AbortController();
    const { signal } = controller;
    const before = previousCheck();
    setCheck(before);
    let timer: number;

    async function refresh() {
      try {
        const [page, summary] = await Promise.all([
          fetchVisits(school, hideBots, { signal }),
          fetchAdmin<VisitOverview>('/portfolio-overview', { after: before?.id }, signal),
        ]);
        if (signal.aborted) return;
        setRecent(page);
        setOverview(summary);
        setError('');
        const newest = Math.max(page.visits[0]?.id ?? 0, summary.notable[0]?.id ?? 0, latestId.current ?? 0, readCheck()?.latest.id ?? 0);
        if (newest && document.visibilityState === 'visible') {
          try {
            localStorage.setItem(lastCheckKey, JSON.stringify({ before, latest: { id: newest, at: Date.now() } } satisfies SavedCheck));
          } catch { /* Without storage nothing is marked as new. */ }
        }
      } catch {
        if (!signal.aborted) setError('방문 기록을 불러오지 못했습니다. 15초마다 다시 시도합니다.');
      } finally {
        if (!signal.aborted) timer = window.setTimeout(refresh, 15_000);
      }
    }

    void refresh();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [active, school, hideBots]);

  function changeExclusion(next: boolean) {
    try {
      localStorage.setItem(VISIT_EXCLUSION_KEY, next ? 'on' : 'off');
      setExcluded(next);
    } catch {
      setError('이 브라우저에는 설정을 저장할 수 없습니다.');
    }
  }

  function resetList() {
    setRecent(null);
    setOlder(null);
  }

  function changeHideBots(next: boolean) {
    setHideBots(next);
    resetList();
    try { localStorage.setItem(hideBotsKey, next ? 'on' : 'off'); } catch { /* Applies until the page closes. */ }
  }

  function selectSchool(next: string) {
    if (next === school) return;
    setSchool(next);
    resetList();
  }

  const visibleVisits = new Map<number, Visit>();
  for (const visit of [...(recent?.visits ?? []), ...(older?.visits ?? [])]) {
    if (!visibleVisits.has(visit.id)) visibleVisits.set(visit.id, visit);
  }
  const nextBefore = older ? older.nextBefore : recent?.nextBefore;
  const visitDays: { day: string; visits: Visit[] }[] = [];
  for (const visit of visibleVisits.values()) {
    const day = dayName(visibleActivityTime(visit));
    const last = visitDays.at(-1);
    if (last?.day === day) last.visits.push(visit);
    else visitDays.push({ day, visits: [visit] });
  }
  const isNew = (visit: Visit) => check !== null && visit.id > check.id;

  async function loadOlder() {
    if (!nextBefore) return;
    setLoadingOlder(true);
    try {
      const page = await fetchVisits(school, hideBots, { before: nextBefore });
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
    {active && <div className="admin-panel admin-visits">
      <h2>방문 기록</h2>
      {error && <p role="status" className="admin-visit-error">{error}</p>}
      {!overview && !error && <p role="status">방문 기록을 불러오는 중입니다.</p>}
      {overview && <>
        <Stats overview={overview} check={check} />
        <div className="admin-dashboard">
          <DailyVisits daily={overview.daily} />
          <SourceTile summaries={overview.schoolSummaries} selected={school} onSelect={source => {
            selectSchool(source);
            list.current?.scrollIntoView({ block: 'start' });
          }} />
          <section id="visit-notable" className="admin-tile" aria-labelledby="notable-heading">
            <div className="admin-tile-heading"><h3 id="notable-heading">눈여겨볼 방문</h3><small>최근 30일</small></div>
            {overview.notable.map(visit => <VisitCard key={visit.id} visit={visit} isNew={isNew(visit)} reasons={visitReasons(visit)} withDate />)}
            {!overview.notable.length && <p className="admin-visit-note">아직 없습니다. 보낸 링크로 왔거나, 대학·연구기관에서 왔거나, 논문을 열었거나, 1분 넘게 본 방문이 여기에 나옵니다.</p>}
          </section>
          <PopularTile popular={overview.popular} />
        </div>
      </>}

      <section ref={list} id="visit-list" className="admin-visit-list" aria-labelledby="list-heading">
        <div className="admin-visit-toolbar">
          <h3 id="list-heading">전체 방문</h3>
          <select aria-label="링크로 거르기" value={school} disabled={loadingOlder} onChange={event => selectSchool(event.target.value)}>
            <option value="">모든 링크</option>
            {sources.map(({ key, name }) => <option key={key} value={key}>{isSchool(key) ? `${name} 링크` : name}</option>)}
            <option value={UNATTRIBUTED_SCHOOL_FILTER}>링크 없이 온 방문</option>
          </select>
          <label className="admin-visit-check">
            <input type="checkbox" checked={!hideBots} disabled={loadingOlder} onChange={event => changeHideBots(!event.target.checked)} />
            봇도 보기
          </label>
        </div>
        {!recent && !error && <p role="status">목록을 불러오는 중입니다.</p>}
        {recent && !visibleVisits.size && <p className="admin-visit-note">{school ? '이 조건에 맞는 방문이 없습니다.' : '기록된 방문이 없습니다.'}</p>}
        {visitDays.map(({ day, visits }) => <section key={day} className="admin-visit-day" aria-label={day}>
          <h4>{day}</h4>
          {visits.map(visit => <VisitCard key={visit.id} visit={visit} isNew={isNew(visit)} />)}
        </section>)}
        {nextBefore && <button type="button" className="secondary" disabled={loadingOlder} onClick={loadOlder}>{loadingOlder ? '불러오는 중…' : '이전 방문 보기'}</button>}
      </section>

      <section className="admin-visit-settings" aria-labelledby="visit-settings-heading">
        <h3 id="visit-settings-heading">설정</h3>
        <label className="admin-visit-check">
          <input type="checkbox" checked={excluded} onChange={event => changeExclusion(event.target.checked)} />
          이 브라우저의 방문은 기록하지 않기
        </label>
        {permission === 'default' && <button type="button" className="secondary" onClick={async () => {
          try { setPermission(await Notification.requestPermission()); } catch { setPermission('unavailable'); }
        }}>브라우저 알림 켜기</button>}
        <p className="admin-visit-note">
          {date.format(VISITS_VISIBLE_SINCE)}부터의 기록입니다. 시각은 한국시간이고 15초마다 새로 불러옵니다. 같은 사람이 다시 와도 새 방문으로 셉니다.
          대학·연구기관은 통신사 이름으로 추정하므로, 집이나 휴대폰으로 접속하면 알 수 없습니다. ‘지난번 확인’은 브라우저마다 따로 기억합니다.
          {permission === 'granted' && ' 관리자 페이지를 열어 두면 브라우저 알림이 옵니다.'}
        </p>
      </section>
    </div>}
  </>;
}

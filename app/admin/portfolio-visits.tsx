'use client';

import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO_API, schools, type School, type Visit, type VisitPage } from '../../lib/portfolio-visits';

const time = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
const date = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', year: 'numeric', month: 'short', day: 'numeric',
});

function visitName(visit: Visit) {
  if (visit.school) return schools[visit.school] ?? visit.school;
  return visit.entryPath?.startsWith('/go/') ? 'CV 링크' : '태그 링크';
}

async function fetchVisits(school: School | '', before?: number, signal?: AbortSignal): Promise<VisitPage> {
  const url = new URL('/portfolio-visits', PORTFOLIO_API);
  if (school) url.searchParams.set('school', school);
  if (before) url.searchParams.set('before', String(before));
  const response = await fetch(url, { credentials: 'include', signal });
  if (!response.ok) throw new Error('방문 기록을 불러오지 못했습니다.');
  return response.json();
}

export function PortfolioVisits({ active, open }: { active: boolean; open: () => void }) {
  const latestId = useRef<number | null>(null);
  const [school, setSchool] = useState<School | ''>('');
  const [recent, setRecent] = useState<VisitPage | null>(null);
  const [older, setOlder] = useState<VisitPage | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [permission, setPermission] = useState<NotificationPermission | 'unavailable'>('unavailable');
  const openPanel = useRef(open);
  openPanel.current = open;

  useEffect(() => {
    if ('Notification' in window) setPermission(Notification.permission);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;

    async function refresh() {
      try {
        const all = await fetchVisits('', undefined, controller.signal);
        if (controller.signal.aborted) return;
        const newest = all.visits[0];
        const previousId = latestId.current;
        if (newest && previousId !== null && newest.id > previousId) {
          const count = all.visits.filter(visit => visit.id > previousId).length;
          const message = count === 1
            ? `${time.format(newest.startedAt)} ${visitName(newest)} 새 방문${newest.ref ? ` · ref=${newest.ref}` : ''}`
            : `포트폴리오 새 방문 ${count}건`;
          setNotice(message);
          if ('Notification' in window && Notification.permission === 'granted') {
            try {
              const notification = new Notification('포트폴리오 방문', { body: message, tag: 'portfolio-visit' });
              notification.onclick = () => { window.focus(); openPanel.current(); notification.close(); };
            } catch { /* The admin banner is also available on mobile browsers. */ }
          }
        }
        latestId.current = Math.max(previousId ?? 0, newest?.id ?? 0);
        const page = school ? await fetchVisits(school, undefined, controller.signal) : all;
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
  }, [school]);

  const visibleVisits = new Map<number, Visit>();
  for (const visit of [...(recent?.visits ?? []), ...(older?.visits ?? [])]) {
    if (!visibleVisits.has(visit.id) && (!school || visit.school === school)) visibleVisits.set(visit.id, visit);
  }
  const nextBefore = older ? older.nextBefore : recent?.nextBefore;

  async function loadOlder() {
    if (!nextBefore) return;
    setLoadingOlder(true);
    try {
      const page = await fetchVisits(school, nextBefore);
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
        <label className="admin-field"><span id="visit-school-label">학교</span>
          <select aria-labelledby="visit-school-label" value={school} disabled={loadingOlder} onChange={event => {
            setSchool(event.target.value as School | '');
            setRecent(null);
            setOlder(null);
          }}>
            <option value="">전체 방문</option>
            {Object.entries(schools).map(([key, name]) => <option key={key} value={key}>{name}</option>)}
          </select>
        </label>
      </div>
      <div className="admin-visit-settings">
        <span>한국시간 · 15초마다 갱신</span>
        {permission === 'default' && <button type="button" className="secondary" onClick={async () => {
          try { setPermission(await Notification.requestPermission()); } catch { setPermission('unavailable'); }
        }}>브라우저 알림 켜기</button>}
        {permission === 'granted' && <span>관리자 페이지를 열어두면 브라우저 알림이 와요.</span>}
      </div>
      {error && <p role="status">{error}</p>}
      {!error && !recent && <p role="status">방문 기록을 불러오는 중입니다.</p>}
      {recent && !visibleVisits.size && <p>기록된 방문이 없습니다.</p>}
      {[...visibleVisits.values()].map(visit => <details className="admin-card admin-visit-card" key={visit.id} open={visit.id === recent?.visits[0]?.id ? true : undefined}>
        <summary>
          <strong>
            {visitName(visit)}
            {visit.entryPath?.startsWith('/go/') && <small>{visit.entryPath}</small>}
            {visit.ref && <small>ref={visit.ref}</small>}
          </strong>
          <span>{date.format(visit.startedAt)} {time.format(visit.startedAt)} · 클릭 {visit.actions.filter(action => action.kind === 'click').length}회</span>
        </summary>
        <ol>
          <li>
            <time dateTime={new Date(visit.startedAt).toISOString()}>{time.format(visit.startedAt)}</time>
            <span>포트폴리오 방문{visit.entryPath && <small>{visit.entryPath}</small>}</span>
          </li>
          {visit.actions.map(action => <li key={action.number}>
            <time dateTime={new Date(action.at).toISOString()}>{time.format(action.at)}</time>
            <span>{action.label} {action.kind === 'click' ? '클릭' : '열람'}
              {action.target && <small>{action.target}</small>}
            </span>
          </li>)}
        </ol>
      </details>)}
      {nextBefore && <button type="button" className="secondary" disabled={loadingOlder} onClick={loadOlder}>이전 방문 보기</button>}
    </section>}
  </>;
}

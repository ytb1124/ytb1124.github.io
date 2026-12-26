'use client';

import { useEffect, useState } from 'react';
import { PORTFOLIO_API, visitSourceName, type LinkClick, type LinkClickPage } from '../../lib/portfolio-visits';
import { visitAutomationLabel, visitLocation, visitOrigin } from './visit-location';
import { ActivityDetails, activityLabel } from './visit-activity';

const day = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' });
const time = new Intl.DateTimeFormat('ko-KR', {
  timeZone: 'Asia/Seoul', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
});
function ClickTable({ school, order }: { school: string; order: 'asc' | 'desc' }) {
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  const cursor = cursors.at(-1) ?? null;
  const [page, setPage] = useState<LinkClickPage | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    let timer: number;

    async function refresh() {
      const url = new URL('/portfolio-clicks', PORTFOLIO_API);
      if (school) url.searchParams.set('school', school);
      if (cursor) url.searchParams.set('cursor', cursor);
      url.searchParams.set('order', order);
      try {
        const response = await fetch(url, { credentials: 'include', signal: controller.signal });
        if (!response.ok) throw new Error('Click history request failed');
        const result: LinkClickPage = await response.json();
        if (!controller.signal.aborted) {
          setPage(result);
          setError(false);
        }
      } catch {
        if (!controller.signal.aborted) setError(true);
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(refresh, 15_000);
      }
    }

    void refresh();
    return () => { controller.abort(); window.clearTimeout(timer); };
  }, [cursor, order, school]);

  return <>
    {error && <p role="status">클릭 내역을 불러오지 못했습니다.</p>}
    {!page && !error && <p role="status">클릭 내역을 불러오는 중입니다.</p>}
    {page && <table className="admin-click-table" aria-label="시간순 클릭 내역">
      <thead><tr><th scope="col">날짜</th><th scope="col">시각</th><th scope="col">클릭한 항목</th><th scope="col">유입</th></tr></thead>
      <tbody>
        {page.clicks.map(click => {
          const timestamp = new Date(click.at).toISOString();
          const location = visitLocation(click.country, click.region);
          const origin = visitOrigin(click);
          const automation = visitAutomationLabel(click.automation);
          return <tr key={`${click.visitId}.${click.number}`}>
            <td><time dateTime={timestamp}>{day.format(click.at)}</time></td>
            <td><time dateTime={timestamp}>{time.format(click.at)}</time></td>
            <td>{activityLabel(click)}<ActivityDetails activity={click} /></td>
            <td>
              <span className={click.school ? undefined : 'admin-click-muted'}>{click.school ? visitSourceName(click.school) : '일반·미상'}</span>
              {automation && <span className="admin-visit-kind" data-kind="bot">{automation}</span>}
              {location && <small>{location}</small>}
              {origin && <small>{origin}</small>}
            </td>
          </tr>;
        })}
        {!page.clicks.length && <tr><td colSpan={4} className="admin-click-muted">기록된 클릭이 없습니다.</td></tr>}
      </tbody>
    </table>}
    {(cursors.length > 1 || page?.nextCursor) && <div className="admin-click-pages">
      <button type="button" className="secondary" disabled={cursors.length === 1} onClick={() => {
        setPage(null);
        setCursors(current => current.slice(0, -1));
      }}>이전 페이지</button>
      <button type="button" className="secondary" disabled={!page?.nextCursor} onClick={() => {
        const next = page?.nextCursor;
        if (!next) return;
        setPage(null);
        setCursors(current => [...current, next]);
      }}>다음 페이지</button>
    </div>}
  </>;
}

export function PortfolioClickTimeline({ school }: { school: string }) {
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  return <section aria-label="클릭 내역">
    <label className="admin-click-sort">
      시각 정렬
      <select value={order} onChange={event => setOrder(event.target.value === 'desc' ? 'desc' : 'asc')}>
        <option value="asc">오래된 순</option>
        <option value="desc">최신 순</option>
      </select>
    </label>
    <ClickTable key={`${school}.${order}`} school={school} order={order} />
  </section>;
}

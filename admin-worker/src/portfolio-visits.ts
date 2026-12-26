import goLinks from '../../content/go-links.json';
import { visitAutomation } from './visit-automation';
import { isSchool, seoulDay, visitReasons, isVisitSource, portfolioRef, referrerSite, visitSourceFromRef, PORTFOLIO_ACTIVE_VIEW_LIMIT_MS, UNATTRIBUTED_SCHOOL_FILTER, VISITS_VISIBLE_SINCE, type PageEngagement, type SchoolLinkClicks, type SchoolVisitSummary, type Visit, type VisitAction, type VisitOverview, type VisitPage } from '../../lib/portfolio-visits';

const batchSize = 20;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function isPortfolioPath(path: unknown): path is string {
  return typeof path === 'string' && path.length <= 400 &&
    path.startsWith('/') && !path.startsWith('//') && !/[?#]/.test(path) && !/^\/admin(?:\/|$)/.test(path);
}

export type PortfolioNotice = { id: string; title: string; body: string };

export async function recordPortfolioEvent(request: Request, db: D1Database, notify?: (notice: PortfolioNotice) => void) {
  const body = await request.text();
  if (body.length > 2_048) return false;

  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return false;
  }
  if (!event || typeof event !== 'object') return false;

  const { key, kind, startedAt, at, number, path, label, target } = event;
  const pageTitle = event.pageTitle ?? null;
  const ref = portfolioRef(event.ref);
  const entryPath = event.entryPath ?? (isSchool(event.school) ? `/${event.school}` : null);
  if (
    typeof key !== 'string' || !uuid.test(key) ||
    !Number.isSafeInteger(startedAt) || !Number.isSafeInteger(at) || at < startedAt ||
    !isPortfolioPath(path) || !isPortfolioPath(entryPath) || (event.ref != null && !ref) ||
    (pageTitle !== null && (typeof pageTitle !== 'string' || pageTitle.length > 160))
  ) return false;

  const entrySlug = entryPath.slice(1);
  const school = isVisitSource(entrySlug) ? entrySlug : visitSourceFromRef(ref) ?? '';
  const isGoEntry = entryPath.startsWith('/go/');
  if (isGoEntry &&
    (kind !== 'click' || number !== 2 || path !== entryPath || !Object.hasOwn(goLinks, entryPath.slice(4)))
  ) return false;

  const now = Date.now();
  const start = Math.min(now, Math.max(now - 86_400_000, startedAt));
  const eventAt = Math.min(now, Math.max(start, at));
  const edgeCountry = request.cf?.country;
  const edgeRegion = request.cf?.region;
  const country = typeof edgeCountry === 'string' && /^[A-Z]{2}$/.test(edgeCountry) && edgeCountry !== 'XX'
    ? edgeCountry : null;
  const region = typeof edgeRegion === 'string' ? edgeRegion.trim().slice(0, 80) || null : null;
  const edgeNetwork = request.cf?.asOrganization;
  const network = typeof edgeNetwork === 'string' ? edgeNetwork.trim().slice(0, 120) || null : null;
  const automation = visitAutomation(request.headers.get('User-Agent'), network, at);
  // Where a visitor came from is extra detail, so a malformed value never rejects the event.
  const fromSite = referrerSite(event.referrerSite);
  const fromPage = isPortfolioPath(event.referrerPage) ? event.referrerPage : null;
  const insertVisit = db.prepare(`
    INSERT INTO portfolio_visits (visit_key, school, started_at, entry_path, ref, country, region,
      referrer_site, referrer_page, network, automation)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT(visit_key) DO NOTHING
  `).bind(key, school, start, entryPath, ref, country, region, fromSite, fromPage, network, automation);

  if (kind === 'engagement') {
    const { viewKey, activeMs, scrollDepth } = event;
    if (!pageTitle || path.startsWith('/go/') ||
      typeof viewKey !== 'string' || !uuid.test(viewKey) ||
      !Number.isSafeInteger(activeMs) || activeMs < 0 || activeMs > PORTFOLIO_ACTIVE_VIEW_LIMIT_MS ||
      !Number.isSafeInteger(scrollDepth) || scrollDepth < 0 || scrollDepth > 100
    ) return false;

    // Heartbeats and exit requests are cumulative and can arrive in any order.
    await db.batch([
      insertVisit,
      db.prepare(`
        INSERT INTO portfolio_page_engagement (visit_id, view_key, path, page_title, last_at, active_ms, scroll_depth)
        SELECT id, ?, ?, ?, ?, ?, ?
        FROM portfolio_visits WHERE visit_key = ? AND school = ? AND ref IS ?
        ON CONFLICT(visit_id, view_key) DO UPDATE SET
          last_at = MAX(last_at, excluded.last_at),
          active_ms = MAX(active_ms, excluded.active_ms),
          scroll_depth = MAX(scroll_depth, excluded.scroll_depth)
        WHERE path = excluded.path
      `).bind(viewKey, path, pageTitle, eventAt, activeMs, scrollDepth, key, school, ref),
    ]);
    return true;
  }

  if (
    !Number.isSafeInteger(number) || number < 1 ||
    typeof label !== 'string' || label.length > 160 ||
    typeof target !== 'string' || target.length > 400
  ) return false;

  // Who it was, in words the owner would recognise at a glance.
  const from = [
    school || ref || entryPath, fromSite, fromPage, country, region, network, automation === 'hosting' && '클라우드·VPN',
  ].filter(Boolean).join(' · ');
  // Crawlers stay in the history but do not interrupt the owner. Neither do
  // visits without a tagged link, unless they open a report.
  const isCrawler = automation && automation !== 'hosting';
  const isQuiet = !school && !ref && !isGoEntry && !(kind === 'click' && target.startsWith('/go/'));
  const announce = isCrawler || isQuiet ? undefined : notify;

  if (kind === 'visit' && number === 1 && path === entryPath) {
    const inserted = await insertVisit.run();
    if (inserted.meta.changes > 0) announce?.({ id: `visit-${key}`, title: '👀 포트폴리오 방문', body: from });
    return true;
  }
  if ((kind !== 'click' && kind !== 'page') || number < 2 || !label) return false;

  // Requests can arrive out of order or be retried while the visitor navigates.
  const [, action] = await db.batch([
    insertVisit,
    db.prepare(`
      INSERT INTO portfolio_actions (visit_id, number, kind, at, path, label, target, page_title)
      SELECT id, ?, ?, ?, ?, ?, ?, ?
      FROM portfolio_visits WHERE visit_key = ? AND school = ? AND ref IS ?
      ON CONFLICT(visit_id, number) DO NOTHING
    `).bind(number, kind, eventAt, path, label, target, pageTitle, key, school, ref),
  ]);
  if (action.meta.changes > 0) {
    announce?.({ id: `action-${key}-${number}`, title: kind === 'click' ? '🔗 링크 클릭' : '📄 페이지 이동', body: `${label} · ${from}` });
  }
  return true;
}

const visitColumns = `id, NULLIF(school, '') AS school, started_at AS startedAt,
  COALESCE(entry_path, '/' || NULLIF(school, '')) AS entryPath, ref, country, region,
  referrer_site AS referrerSite, referrer_page AS referrerPage, network, automation`;

type VisitRow = Omit<Visit, 'actions'> & ({ number: null } | VisitAction);

function readSchoolFilter(url: URL) {
  const school = url.searchParams.get('school');
  return school === UNATTRIBUTED_SCHOOL_FILTER ? '' : isVisitSource(school) ? school : null;
}

/** `bots=0` leaves out crawlers. Cloud and VPN networks stay, because people use them too. */
function hidesBots(url: URL) {
  return url.searchParams.get('bots') === '0' ? 1 : 0;
}

const notBot = "(automation IS NULL OR automation = 'hosting')";
const day = 86_400_000;
const notableLimit = 5;
const popularLimit = 6;

/** Counts each page or report once per visit. Both languages count as one. */
function popularContent(visits: Iterable<Visit>): VisitOverview['popular'] {
  const found = new Map<string, VisitOverview['popular'][number]>();
  for (const visit of visits) {
    const seen = new Set<string>();
    for (const { kind, path, label, target } of visit.actions) {
      const link = path.startsWith('/go/') ? path : target;
      const opened = kind === 'page' ? path.replace(/^\/ko(?=\/|$)/, '') || '/' : link.startsWith('/go/') ? link.replace(/-ko$/, '') : '';
      if (!opened || opened === '/' || isVisitSource(opened.slice(1)) || seen.has(opened)) continue;
      seen.add(opened);
      const item = found.get(opened) ?? { path: opened, label, visits: 0 };
      item.visits += 1;
      found.set(opened, item);
    }
  }
  return [...found.values()].sort((a, b) => b.visits - a.visits).slice(0, popularLimit);
}

/** What the owner should see first: how many visits are new, and which ones stand out. */
export async function readPortfolioOverview(db: D1Database, url: URL): Promise<VisitOverview> {
  const now = Date.now();
  const after = Number(url.searchParams.get('after'));
  const hasAfter = Number.isSafeInteger(after) && after > 0;
  const since = Math.max(VISITS_VISIBLE_SINCE, now - 30 * day);
  const weekStart = Date.parse(`${seoulDay(now - 6 * day)}T00:00:00+09:00`);
  const recent = `SELECT id FROM portfolio_visits WHERE started_at >= ? AND ${notBot} ORDER BY id DESC LIMIT 300`;

  const [counts, dailyRows, visitRows, actionRows, engagementRows] = await db.batch([
    db.prepare(`
      SELECT
        COALESCE(SUM(id > ? AND ${notBot}), 0) AS freshVisits, COALESCE(SUM(id > ? AND NOT ${notBot}), 0) AS freshBots,
        COALESCE(SUM(started_at >= ? AND ${notBot}), 0) AS weekVisits, COALESCE(SUM(started_at >= ? AND NOT ${notBot}), 0) AS weekBots
      FROM portfolio_visits WHERE started_at >= ?
    `).bind(hasAfter ? after : 0, hasAfter ? after : 0, weekStart, weekStart, VISITS_VISIBLE_SINCE),
    db.prepare(`
      SELECT date(started_at / 1000 + 32400, 'unixepoch') AS day,
        SUM(${notBot}) AS visits, SUM(NOT ${notBot}) AS bots
      FROM portfolio_visits WHERE started_at >= ? GROUP BY day ORDER BY day
    `).bind(since),
    db.prepare(`SELECT ${visitColumns} FROM portfolio_visits WHERE id IN (${recent}) ORDER BY id DESC`).bind(since),
    db.prepare(`
      SELECT visit_id AS visitId, number, kind, at, path, label, target, page_title AS pageTitle
      FROM portfolio_actions WHERE visit_id IN (${recent}) ORDER BY visit_id, number
    `).bind(since),
    db.prepare(`
      SELECT visit_id AS visitId, path, MAX(page_title) AS pageTitle,
        SUM(active_ms) AS activeMs, MAX(scroll_depth) AS scrollDepth
      FROM portfolio_page_engagement WHERE visit_id IN (${recent})
      GROUP BY visit_id, path ORDER BY activeMs DESC
    `).bind(since),
  ]);

  const visits = new Map((visitRows.results as Omit<Visit, 'actions'>[]).map(visit => [visit.id, { ...visit, actions: [] } as Visit]));
  for (const { visitId, ...action } of actionRows.results as (VisitAction & { visitId: number })[]) visits.get(visitId)?.actions.push(action);
  for (const { visitId, ...page } of engagementRows.results as (PageEngagement & { visitId: number })[]) {
    const visit = visits.get(visitId);
    if (visit) (visit.engagement ??= []).push(page);
  }

  const { freshVisits, freshBots, weekVisits, weekBots } = counts.results[0] as Record<string, number>;
  const notable = [...visits.values()].filter(visit => visitReasons(visit).length > 0);
  return {
    fresh: hasAfter ? { visits: freshVisits, bots: freshBots } : null,
    week: { visits: weekVisits, bots: weekBots },
    daily: dailyRows.results as VisitOverview['daily'],
    notable: notable.slice(0, notableLimit),
    notableCount: notable.length,
    popular: popularContent(visits.values()),
    schoolSummaries: await readSchoolSummaries(db),
  };
}

async function readSchoolSummaries(db: D1Database) {
  const activity = db.prepare(`
    WITH visible AS (
      SELECT id, school, started_at, entry_path, country, region,
        COALESCE(entry_path, '') GLOB '/go/*' AS cvLink
      FROM portfolio_visits
    ), events AS (
      SELECT school, id, started_at AS at, 1 AS number, 'visit' AS kind, entry_path AS label, country, region, cvLink
      FROM visible WHERE NOT cvLink AND started_at >= ?
      UNION ALL
      SELECT v.school, v.id, a.at, a.number, a.kind, a.label, v.country, v.region, v.cvLink
      FROM visible v JOIN portfolio_actions a ON a.visit_id = v.id AND a.at >= ?
    ), ranked AS (
      SELECT school, at, kind, label, country, region,
        SUM(kind = 'visit') OVER (PARTITION BY school) AS visits,
        SUM(kind = 'click') OVER (PARTITION BY school) AS clicks,
        SUM(kind = 'click' AND cvLink) OVER (PARTITION BY school) AS cvClicks,
        ROW_NUMBER() OVER (PARTITION BY school ORDER BY at DESC, id DESC, number DESC) AS position
      FROM events
    )
    SELECT NULLIF(school, '') AS school, visits, clicks, cvClicks,
      at AS latestAt, kind AS latestKind, label AS latestLabel, country AS latestCountry, region AS latestRegion
    FROM ranked WHERE position = 1
  `).bind(VISITS_VISIBLE_SINCE, VISITS_VISIBLE_SINCE).all<Omit<SchoolVisitSummary, 'links'>>();

  // Keep CV short links stable across destination changes. Older YouTube events
  // can share the same path because their query strings were not recorded.
  const linkCounts = db.prepare(`
    WITH link_clicks AS (
      SELECT NULLIF(v.school, '') AS school, a.label, a.at,
        CASE WHEN a.path = v.entry_path AND a.path GLOB '/go/*' THEN a.path ELSE a.target END AS target,
        CASE WHEN a.target GLOB '*youtube.com/watch' OR a.target GLOB '*youtube.com/playlist'
          THEN a.label ELSE '' END AS label_key
      FROM portfolio_visits v JOIN portfolio_actions a ON a.visit_id = v.id
      WHERE a.at >= ? AND a.kind = 'click' AND a.target <> ''
    )
    SELECT school, target, MIN(label) AS label, COUNT(*) AS clicks
    FROM link_clicks GROUP BY school, target, label_key
    ORDER BY clicks DESC, MAX(at) DESC, label COLLATE NOCASE, target
  `).bind(VISITS_VISIBLE_SINCE).all<SchoolLinkClicks & Pick<SchoolVisitSummary, 'school'>>();

  const [summaries, counts] = await Promise.all([activity, linkCounts]);
  const linksBySchool = new Map<SchoolVisitSummary['school'], SchoolLinkClicks[]>();
  for (const { school, ...link } of counts.results) {
    const links = linksBySchool.get(school) ?? [];
    links.push(link);
    linksBySchool.set(school, links);
  }
  return summaries.results.map(summary => ({ ...summary, links: linksBySchool.get(summary.school) ?? [] }));
}

export async function readPortfolioVisits(db: D1Database, url: URL): Promise<VisitPage> {
  const before = Number(url.searchParams.get('before'));
  const schoolFilter = readSchoolFilter(url);
  const history = db.prepare(`
    WITH recent AS (
      SELECT ${visitColumns}
      FROM portfolio_visits
      WHERE id < ? AND (? IS NULL OR school = ?)
        AND (? = 0 OR automation IS NULL OR automation = 'hosting')
        AND (started_at >= ? OR EXISTS (
          SELECT 1 FROM portfolio_actions a WHERE a.visit_id = portfolio_visits.id AND a.at >= ?
        ))
      ORDER BY id DESC
      LIMIT ?
    )
    SELECT recent.*, action.number, action.kind, action.at, action.path, action.label, action.target,
      action.page_title AS pageTitle
    FROM recent
    LEFT JOIN portfolio_actions action ON action.visit_id = recent.id AND action.at >= ?
    ORDER BY recent.id DESC, action.number
  `).bind(
    Number.isSafeInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER,
    schoolFilter,
    schoolFilter,
    hidesBots(url),
    VISITS_VISIBLE_SINCE,
    VISITS_VISIBLE_SINCE,
    batchSize + 1,
    VISITS_VISIBLE_SINCE,
  ).all<VisitRow>();
  const { results } = await history;

  const visits = new Map<number, Visit>();
  for (const row of results) {
    let visit = visits.get(row.id);
    if (!visit) {
      const { id, school, startedAt, entryPath, ref, country, region, referrerSite, referrerPage, network, automation } = row;
      visit = { id, school, startedAt, entryPath, ref, country, region, referrerSite, referrerPage, network, automation, actions: [] };
      visits.set(row.id, visit);
    }
    if (row.number !== null) {
      const { number, kind, at, path, label, target, pageTitle } = row;
      visit.actions.push({ number, kind, at, path, label, target, pageTitle });
    }
  }

  const page = [...visits.values()].slice(0, batchSize);
  if (page.length && url.searchParams.get('engagement') === '1') {
    const ids = page.map(visit => visit.id);
    const { results: engagement } = await db.prepare(`
      SELECT visit_id AS visitId, path, MAX(page_title) AS pageTitle,
        SUM(active_ms) AS activeMs, MAX(scroll_depth) AS scrollDepth
      FROM portfolio_page_engagement
      WHERE last_at >= ? AND visit_id IN (${ids.map(() => '?').join(', ')})
      GROUP BY visit_id, path
      ORDER BY activeMs DESC, scrollDepth DESC, path
    `).bind(VISITS_VISIBLE_SINCE, ...ids).all<PageEngagement & { visitId: number }>();
    for (const { visitId, ...data } of engagement) {
      const visit = visits.get(visitId);
      if (visit) (visit.engagement ??= []).push(data);
    }
  }
  return { visits: page, nextBefore: visits.size > batchSize ? page[page.length - 1].id : null };
}

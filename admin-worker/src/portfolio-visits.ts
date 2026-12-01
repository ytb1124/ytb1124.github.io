import { isSchool, type Visit, type VisitAction, type VisitPage } from '../../lib/portfolio-visits';

const batchSize = 20;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function recordPortfolioEvent(request: Request, db: D1Database) {
  const body = await request.text();
  if (body.length > 2_048) return false;

  let event;
  try {
    event = JSON.parse(body);
  } catch {
    return false;
  }
  if (!event || typeof event !== 'object') return false;

  const { key, school, kind, startedAt, at, number, path, label, target } = event;
  if (
    !isSchool(school) || typeof key !== 'string' || !uuid.test(key) ||
    !Number.isSafeInteger(number) || number < 1 ||
    !Number.isSafeInteger(startedAt) || !Number.isSafeInteger(at) || at < startedAt ||
    typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') ||
    path.length > 400 || /[?#]/.test(path) || /^\/admin(?:\/|$)/.test(path) ||
    typeof label !== 'string' || label.length > 160 ||
    typeof target !== 'string' || target.length > 400
  ) return false;

  const now = Date.now();
  const start = Math.min(now, Math.max(now - 86_400_000, startedAt));
  const insertVisit = db.prepare(`
    INSERT INTO portfolio_visits (visit_key, school, started_at)
    VALUES (?, ?, ?) ON CONFLICT(visit_key) DO NOTHING
  `).bind(key, school, start);

  if (kind === 'visit' && number === 1 && path === `/${school}`) {
    await insertVisit.run();
    return true;
  }
  if ((kind !== 'click' && kind !== 'page') || number < 2 || !label) return false;

  // Requests can arrive out of order or be retried while the visitor navigates.
  await db.batch([
    insertVisit,
    db.prepare(`
      INSERT INTO portfolio_actions (visit_id, number, kind, at, path, label, target)
      SELECT id, ?, ?, ?, ?, ?, ?
      FROM portfolio_visits WHERE visit_key = ? AND school = ?
      ON CONFLICT(visit_id, number) DO NOTHING
    `).bind(number, kind, Math.min(now, Math.max(start, at)), path, label, target, key, school),
  ]);
  return true;
}

type VisitRow = {
  id: number;
  school: Visit['school'];
  startedAt: number;
} & ({ number: null } | VisitAction);

export async function readPortfolioVisits(db: D1Database, url: URL): Promise<VisitPage> {
  const before = Number(url.searchParams.get('before'));
  const school = url.searchParams.get('school');
  const { results } = await db.prepare(`
    WITH recent AS (
      SELECT id, school, started_at AS startedAt
      FROM portfolio_visits
      WHERE id < ? AND (? IS NULL OR school = ?)
      ORDER BY id DESC
      LIMIT ?
    )
    SELECT recent.*, action.number, action.kind, action.at, action.path, action.label, action.target
    FROM recent
    LEFT JOIN portfolio_actions action ON action.visit_id = recent.id
    ORDER BY recent.id DESC, action.number
  `).bind(
    Number.isSafeInteger(before) && before > 0 ? before : Number.MAX_SAFE_INTEGER,
    isSchool(school) ? school : null,
    isSchool(school) ? school : null,
    batchSize + 1,
  ).all<VisitRow>();

  const visits = new Map<number, Visit>();
  for (const row of results) {
    let visit = visits.get(row.id);
    if (!visit) {
      visit = { id: row.id, school: row.school, startedAt: row.startedAt, actions: [] };
      visits.set(row.id, visit);
    }
    if (row.number !== null) {
      const { number, kind, at, path, label, target } = row;
      visit.actions.push({ number, kind, at, path, label, target });
    }
  }

  const page = [...visits.values()].slice(0, batchSize);
  return { visits: page, nextBefore: visits.size > batchSize ? page[page.length - 1].id : null };
}

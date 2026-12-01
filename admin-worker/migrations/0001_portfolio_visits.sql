CREATE TABLE portfolio_visits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visit_key TEXT NOT NULL UNIQUE,
  school TEXT NOT NULL,
  started_at INTEGER NOT NULL
);

CREATE TABLE portfolio_actions (
  visit_id INTEGER NOT NULL REFERENCES portfolio_visits(id) ON DELETE CASCADE,
  number INTEGER NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('click', 'page')),
  at INTEGER NOT NULL,
  path TEXT NOT NULL,
  label TEXT NOT NULL,
  target TEXT NOT NULL,
  PRIMARY KEY (visit_id, number)
);

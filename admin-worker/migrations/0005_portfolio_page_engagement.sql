CREATE TABLE portfolio_page_engagement (
  visit_id INTEGER NOT NULL REFERENCES portfolio_visits(id) ON DELETE CASCADE,
  view_key TEXT NOT NULL,
  path TEXT NOT NULL,
  page_title TEXT NOT NULL,
  last_at INTEGER NOT NULL,
  active_ms INTEGER NOT NULL,
  scroll_depth INTEGER NOT NULL,
  PRIMARY KEY (visit_id, view_key)
);

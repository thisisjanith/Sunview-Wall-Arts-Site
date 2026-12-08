-- Visitor statistics for the admin "Visitors" page.
-- No cookies and no personal data: a visitor is an anonymous id made from a hash of
-- (secret + IP address + browser + date), so it changes every day and can't be traced back.

-- One row per page view on the public site
CREATE TABLE IF NOT EXISTS page_views (
  id INTEGER PRIMARY KEY,
  visitor TEXT NOT NULL,
  day TEXT NOT NULL,                  -- YYYY-MM-DD, Sri Lanka time
  path TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT '',    -- referring site, e.g. facebook.com ('' = typed in / direct)
  country TEXT NOT NULL DEFAULT '',   -- two-letter code from Cloudflare
  device TEXT NOT NULL DEFAULT '',    -- mobile / tablet / desktop
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS page_views_day ON page_views (day);

-- Who has a page open right now (updated every ~40 seconds while a tab is visible)
CREATE TABLE IF NOT EXISTS live_visitors (
  visitor TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  seen INTEGER NOT NULL               -- unix time in ms
);
CREATE INDEX IF NOT EXISTS live_visitors_seen ON live_visitors (seen);

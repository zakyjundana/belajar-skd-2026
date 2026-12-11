PRAGMA foreign_keys = ON;

-- Keep only operational failure metadata. Never store request headers,
-- query strings, bodies, cookies, tokens, emails, IP addresses, or stack traces.
CREATE TABLE IF NOT EXISTS incident_events (
  id TEXT PRIMARY KEY,
  request_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL CHECK (event_type IN ('HTTP_5XX', 'UNHANDLED_EXCEPTION')),
  route TEXT NOT NULL CHECK (length(route) <= 160),
  method TEXT NOT NULL CHECK (length(method) <= 16),
  status INTEGER NOT NULL CHECK (status >= 500 AND status <= 599),
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 0),
  error_name TEXT CHECK (error_name IS NULL OR length(error_name) <= 60),
  colo TEXT CHECK (colo IS NULL OR length(colo) <= 4),
  occurred_at TEXT NOT NULL,
  expires_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_incident_events_occurred
  ON incident_events(occurred_at DESC);

CREATE INDEX IF NOT EXISTS idx_incident_events_type_occurred
  ON incident_events(event_type, occurred_at DESC);

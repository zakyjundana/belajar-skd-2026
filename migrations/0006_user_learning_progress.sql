-- Store compact, account-scoped learning progress snapshots for cross-device recovery.
-- Practice counters are per-device monotonic counters so snapshots can be merged
-- without double-counting the same device's previous history.
CREATE TABLE IF NOT EXISTS user_learning_progress (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision >= 1),
  progress_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_user_learning_progress_updated
  ON user_learning_progress(updated_at);

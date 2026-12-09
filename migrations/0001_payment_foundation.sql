PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT,
  google_sub TEXT UNIQUE,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS plans (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  price_idr INTEGER NOT NULL CHECK (price_idr > 0),
  duration_days INTEGER NOT NULL CHECK (duration_days > 0),
  is_active INTEGER NOT NULL DEFAULT 0 CHECK (is_active IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- Draft price examples only. Keep disabled until the owner confirms the final offer.
INSERT OR IGNORE INTO plans (code, name, description, price_idr, duration_days, is_active)
VALUES
  ('premium_30d', 'Premium 30 Hari', 'Akses premium selama 30 hari.', 49000, 30, 0),
  ('premium_90d', 'Premium 90 Hari', 'Akses premium selama 90 hari.', 99000, 90, 0);

CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id),
  plan_code TEXT NOT NULL REFERENCES plans(code),
  amount_requested INTEGER NOT NULL CHECK (amount_requested > 0),
  amount_due INTEGER,
  currency TEXT NOT NULL DEFAULT 'IDR',
  provider TEXT NOT NULL DEFAULT 'klikqris',
  status TEXT NOT NULL DEFAULT 'PENDING'
    CHECK (status IN ('PENDING', 'PAID', 'EXPIRED', 'FAILED')),
  idempotency_key TEXT NOT NULL,
  provider_signature TEXT,
  qris_url TEXT,
  direct_url TEXT,
  expires_at TEXT,
  paid_at TEXT,
  provider_create_json TEXT,
  provider_status_json TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (user_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_payments_user_created ON payments(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_payments_status_created ON payments(status, created_at DESC);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  payment_id TEXT NOT NULL UNIQUE REFERENCES payments(id),
  plan_code TEXT NOT NULL REFERENCES plans(code),
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_end ON subscriptions(user_id, ends_at DESC);

CREATE TABLE IF NOT EXISTS payment_events (
  id TEXT PRIMARY KEY,
  order_id TEXT NOT NULL,
  provider_status TEXT NOT NULL,
  signature TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  received_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (order_id, provider_status, signature)
);

CREATE INDEX IF NOT EXISTS idx_payment_events_order ON payment_events(order_id, received_at DESC);

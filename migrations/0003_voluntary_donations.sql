PRAGMA foreign_keys = ON;

-- Retire draft time-limited packages; the donation is a single permanent unlock.
UPDATE plans SET is_active = 0 WHERE code IN ('premium_30d', 'premium_90d');

INSERT INTO plans (code, name, description, price_idr, duration_days, is_active)
VALUES (
  'donation_once',
  'Donasi Sukarela',
  'Kontribusi satu kali untuk membuka akses penuh Belajar SKD 2026 secara permanen.',
  1,
  1,
  1
)
ON CONFLICT(code) DO UPDATE SET
  name = excluded.name,
  description = excluded.description,
  price_idr = excluded.price_idr,
  duration_days = excluded.duration_days,
  is_active = 1,
  updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now');

ALTER TABLE payments ADD COLUMN qris_image TEXT;

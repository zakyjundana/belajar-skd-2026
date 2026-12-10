-- Version 0 means the legacy unpeppered PBKDF2 verifier.
-- Version 1 means HMAC-peppered PBKDF2 with NFKC-normalized password input.
-- Existing accounts remain on version 0 and are upgraded after a successful login.
ALTER TABLE users ADD COLUMN password_version INTEGER NOT NULL DEFAULT 0;

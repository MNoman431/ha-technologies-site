-- Users + password-reset storage. Safe to run repeatedly (IF NOT EXISTS everywhere).
CREATE TABLE IF NOT EXISTS users (
  id                  uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name                text        NOT NULL,
  email               text        NOT NULL,
  password_hash       text        NOT NULL,
  -- Bumped when the password changes; JWTs carry it, so old sessions stop working.
  token_version       integer     NOT NULL DEFAULT 0,
  -- Only the SHA-256 of the emailed reset token is stored, never the token itself.
  reset_token_hash    text,
  reset_token_expires timestamptz,
  created_at          timestamptz NOT NULL DEFAULT now(),
  updated_at          timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT users_email_lowercase CHECK (email = lower(email))
);

-- The unique index is what makes duplicate signups impossible even under concurrent requests (SQLSTATE 23505).
CREATE UNIQUE INDEX IF NOT EXISTS users_email_key ON users (email);
CREATE INDEX IF NOT EXISTS users_reset_token_hash_idx ON users (reset_token_hash) WHERE reset_token_hash IS NOT NULL;

-- One-time passcode (OTP) for "forgot password": only a keyed hash is stored, never the code itself.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS otp_hash     text,
  ADD COLUMN IF NOT EXISTS otp_expires  timestamptz,
  ADD COLUMN IF NOT EXISTS otp_attempts integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS otp_sent_at  timestamptz;

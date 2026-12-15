-- Email verification at sign-up. A separate OTP lives in its own columns so it never collides with the password-reset OTP.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS email_verified_at    timestamptz,
  ADD COLUMN IF NOT EXISTS verify_otp_hash      text,
  ADD COLUMN IF NOT EXISTS verify_otp_expires   timestamptz,
  ADD COLUMN IF NOT EXISTS verify_otp_attempts  integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS verify_otp_sent_at   timestamptz;

-- Accounts that existed before this feature are grandfathered as verified so nobody is locked out.
-- (Migrations run once, so this never touches accounts created afterwards.)
UPDATE users SET email_verified_at = created_at WHERE email_verified_at IS NULL;

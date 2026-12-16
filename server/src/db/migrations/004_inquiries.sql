-- Consultation enquiries from the 4-step "Let's make it happen" wizard. Safe to run repeatedly.
CREATE TABLE IF NOT EXISTS inquiries (
  id                        uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Short human-friendly id shown to the visitor and quoted in both emails (e.g. HA-7K3QX9).
  reference                 text        NOT NULL,
  -- Step 1 + 2: what they want and the follow-up answers ({ "seo.seo-state": ["No SEO yet"], ... }).
  services                  text[]      NOT NULL,
  answers                   jsonb       NOT NULL DEFAULT '{}'::jsonb,
  priority                  text        NOT NULL,
  location                  text        NOT NULL,
  industry                  text,
  about                     text        NOT NULL,
  currency                  text        NOT NULL DEFAULT 'PKR',
  budget                    text,
  start_timing              text,
  link                      text,
  -- Step 3: contact details.
  name                      text        NOT NULL,
  email                     text        NOT NULL,
  phone                     text,
  company                   text,
  -- Lead handling. Moved by the team (SQL for now, an admin UI later).
  status                    text        NOT NULL DEFAULT 'new',
  -- Email delivery is best-effort and never blocks saving the lead: pending | sent | failed | skipped (SMTP not configured).
  team_email_status         text        NOT NULL DEFAULT 'pending',
  confirmation_email_status text        NOT NULL DEFAULT 'pending',
  created_at                timestamptz NOT NULL DEFAULT now(),
  updated_at                timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT inquiries_email_lowercase CHECK (email = lower(email)),
  CONSTRAINT inquiries_status_valid CHECK (status IN ('new', 'contacted', 'qualified', 'won', 'lost', 'spam')),
  CONSTRAINT inquiries_team_email_status_valid CHECK (team_email_status IN ('pending', 'sent', 'failed', 'skipped')),
  CONSTRAINT inquiries_confirmation_email_status_valid CHECK (confirmation_email_status IN ('pending', 'sent', 'failed', 'skipped'))
);

CREATE UNIQUE INDEX IF NOT EXISTS inquiries_reference_key ON inquiries (reference);
CREATE INDEX IF NOT EXISTS inquiries_status_created_idx ON inquiries (status, created_at DESC);
-- Used by the "no more than a few per address per hour" guard.
CREATE INDEX IF NOT EXISTS inquiries_email_created_idx ON inquiries (email, created_at DESC);

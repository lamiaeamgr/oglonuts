ALTER TABLE pages
  ADD COLUMN IF NOT EXISTS content_overrides JSONB NOT NULL DEFAULT '{}'::jsonb;

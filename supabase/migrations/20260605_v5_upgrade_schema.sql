-- V5: Social posting queue
CREATE TABLE IF NOT EXISTS social_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL CHECK (platform IN ('linkedin', 'twitter', 'instagram')),
  content TEXT NOT NULL,
  scheduled_at TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'queued' CHECK (status IN ('queued', 'posted', 'failed')),
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- V5: Freelance leads matching
CREATE TABLE IF NOT EXISTS freelance_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  platform TEXT NOT NULL,
  url TEXT,
  match_score INT DEFAULT 0,
  analysis JSONB DEFAULT '{}'::jsonb,
  status TEXT DEFAULT 'open' CHECK (status IN ('open', 'applied', 'saved', 'ignored')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- V5: Automation failures / self-healing logs
CREATE TABLE IF NOT EXISTS automation_failures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  rule_id UUID,
  error_message TEXT NOT NULL,
  occurred_at TIMESTAMPTZ DEFAULT NOW(),
  retries INT DEFAULT 0
);

-- ============================================================================
-- 0011 — Content intake: AI-assisted drafts, human verification, intake board
-- ============================================================================
-- Nothing is published automatically. AI does the typing; an editor checks
-- every critical field against the official PDF before publishing.

-- Verification record on each notification. last_verified_at (public
-- "checked against the official notification" line) is now set only when an
-- editor completes the verify checklist, never just by publishing.
ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS drafted_with_ai boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS verified_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS verified_by_name text,
  ADD COLUMN IF NOT EXISTS verification_checklist jsonb;

-- Daily official-sources checklist: who checked a portal last.
ALTER TABLE public.official_sources
  ADD COLUMN IF NOT EXISTS last_checked_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS last_checked_by_name text;

-- The intake board: every recruitment from first sighting to published.
CREATE TABLE public.content_intake (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  content_type text NOT NULL DEFAULT 'notification' CHECK (content_type IN ('notification', 'exam', 'syllabus', 'current_affairs', 'gk', 'question_paper')),
  stage text NOT NULL DEFAULT 'inbox' CHECK (stage IN ('inbox', 'drafted', 'published', 'needs_update', 'dropped')),
  source_url text,
  official_pdf_url text,
  official_source_id uuid REFERENCES public.official_sources(id) ON DELETE SET NULL,
  jurisdiction_level text CHECK (jurisdiction_level IS NULL OR jurisdiction_level IN ('central', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  job_category_id uuid REFERENCES public.job_categories(id) ON DELETE SET NULL,
  closing_date date,
  notes text,
  assigned_to uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  assigned_to_name text,
  notification_id uuid REFERENCES public.notifications(id) ON DELETE SET NULL,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_by_name text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_content_intake_stage ON public.content_intake(stage, updated_at DESC);
CREATE INDEX idx_content_intake_notification ON public.content_intake(notification_id);

CREATE TRIGGER set_content_intake_updated_at
  BEFORE UPDATE ON public.content_intake
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.content_intake ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage content intake" ON public.content_intake FOR ALL
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Earlier code stamped last_verified_at on every publish. Those stamps weren't
-- earned through a checklist, so clear them; editors re-verify from the board.
UPDATE public.notifications SET last_verified_at = NULL WHERE verification_checklist IS NULL;

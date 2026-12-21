-- ============================================================================
-- 0010 — GK library, Interview Corner and community hub
-- ============================================================================

-- ----------------------------------------------------------------------------
-- GK library: short revision notes for India, each state and each UT.
-- ----------------------------------------------------------------------------
CREATE TABLE public.gk_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  scope text NOT NULL DEFAULT 'india' CHECK (scope IN ('india', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  subject text NOT NULL DEFAULT 'other' CHECK (
    subject IN ('history', 'geography', 'polity', 'economy', 'science', 'culture', 'personalities', 'schemes', 'firsts_awards', 'other')
  ),
  -- Optional exam this note is most useful for; state notes also show on that state's PSC exams.
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  summary text NOT NULL DEFAULT '',
  body_html text NOT NULL DEFAULT '',
  most_asked_html text,
  -- Plain-text quiz so drafts can be pasted straight in. Format in the admin help text.
  quiz_text text,
  pdf_url text,
  source_note text,
  sort_order integer NOT NULL DEFAULT 0,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'published', 'archived')),
  published_at timestamptz,
  archived_at timestamptz,
  seo_title text,
  meta_description text,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_gk_notes_scope ON public.gk_notes(scope, state_id, ut_id, subject) WHERE publication_status = 'published';
CREATE INDEX idx_gk_notes_exam ON public.gk_notes(exam_id) WHERE publication_status = 'published';

-- ----------------------------------------------------------------------------
-- Interview Corner: editorial guides and candidates' experiences.
-- ----------------------------------------------------------------------------
CREATE TABLE public.interview_guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  guide_type text NOT NULL DEFAULT 'preparation' CHECK (
    guide_type IN ('preparation', 'daf', 'common_questions', 'dress_conduct', 'marking', 'other')
  ),
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  exam_category_id uuid REFERENCES public.exam_categories(id) ON DELETE SET NULL,
  summary text NOT NULL DEFAULT '',
  body_html text NOT NULL DEFAULT '',
  sort_order integer NOT NULL DEFAULT 0,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'published', 'archived')),
  published_at timestamptz,
  archived_at timestamptz,
  seo_title text,
  meta_description text,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.interview_experiences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  exam_name text NOT NULL,
  post_name text,
  interview_year integer CHECK (interview_year IS NULL OR interview_year BETWEEN 1990 AND 2100),
  board_name text,
  duration_minutes integer CHECK (duration_minutes IS NULL OR duration_minutes BETWEEN 1 AND 600),
  outcome text NOT NULL DEFAULT 'not_shared' CHECK (outcome IN ('selected', 'not_selected', 'awaiting', 'not_shared')),
  questions_text text NOT NULL,
  experience_text text,
  tips_text text,
  display_name text,
  -- Private: only editors see these.
  contact text,
  ip_hash text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'published', 'rejected')),
  editor_note text,
  published_at timestamptz,
  reviewed_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_interview_experiences_status ON public.interview_experiences(status, created_at DESC);

-- ----------------------------------------------------------------------------
-- Community hub: our official Telegram, WhatsApp and other channels.
-- ----------------------------------------------------------------------------
CREATE TABLE public.community_channels (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  platform text NOT NULL CHECK (platform IN ('telegram', 'whatsapp', 'youtube', 'instagram', 'other')),
  url text NOT NULL CHECK (url ~ '^https://'),
  audience text NOT NULL DEFAULT 'all_india' CHECK (audience IN ('all_india', 'central', 'state', 'ut', 'category')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  job_category_id uuid REFERENCES public.job_categories(id) ON DELETE SET NULL,
  description text,
  posts_what text,
  language text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- updated_at triggers
CREATE TRIGGER set_gk_notes_updated_at BEFORE UPDATE ON public.gk_notes FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_interview_guides_updated_at BEFORE UPDATE ON public.interview_guides FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_interview_experiences_updated_at BEFORE UPDATE ON public.interview_experiences FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER set_community_channels_updated_at BEFORE UPDATE ON public.community_channels FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Row level security
ALTER TABLE public.gk_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_experiences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_channels ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads published GK notes" ON public.gk_notes FOR SELECT
  USING (publication_status = 'published' AND archived_at IS NULL);
CREATE POLICY "Admins manage GK notes" ON public.gk_notes FOR ALL
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Public reads published interview guides" ON public.interview_guides FOR SELECT
  USING (publication_status = 'published' AND archived_at IS NULL);
CREATE POLICY "Admins manage interview guides" ON public.interview_guides FOR ALL
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- Experiences: the public never reads this table directly (contact and ip_hash
-- are private). Published experiences are served by the app with the service
-- role and only public columns; submissions go through the app's API.
CREATE POLICY "Admins manage interview experiences" ON public.interview_experiences FOR ALL
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Public reads active community channels" ON public.community_channels FOR SELECT
  USING (is_active = true);
CREATE POLICY "Admins manage community channels" ON public.community_channels FOR ALL
  USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

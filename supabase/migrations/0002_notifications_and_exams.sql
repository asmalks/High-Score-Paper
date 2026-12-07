-- Migration 0002: Examinations & Government Job Notifications

-- ============================================================================
-- 1. PERMANENT EXAMINATION DIRECTORY
-- ============================================================================

CREATE TABLE public.exam_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.exams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_name text,
  exam_category_id uuid REFERENCES public.exam_categories(id) ON DELETE SET NULL,
  organisation_id uuid REFERENCES public.organisations(id) ON DELETE SET NULL,
  recruitment_board_id uuid REFERENCES public.recruitment_boards(id) ON DELETE SET NULL,
  jurisdiction_level text NOT NULL DEFAULT 'central' CHECK (jurisdiction_level IN ('central', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  exam_level text DEFAULT 'graduate',
  qualification_summary text,
  age_criteria_summary text,
  introduction_html text NOT NULL DEFAULT '',
  overview_html text NOT NULL DEFAULT '',
  selection_procedure_html text NOT NULL DEFAULT '',
  preparation_strategy_html text NOT NULL DEFAULT '',
  recommended_books_html text NOT NULL DEFAULT '',
  official_website text,
  logo_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  is_popular boolean NOT NULL DEFAULT false,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  scheduled_for timestamptz,
  archived_at timestamptz,
  seo_title text,
  meta_description text,
  canonical_url text,
  og_title text,
  og_description text,
  og_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_exams_status ON public.exams(publication_status, is_popular) WHERE archived_at IS NULL;
CREATE INDEX idx_exams_fts ON public.exams USING GIN(search_vector);

CREATE TABLE public.exam_stages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  name text NOT NULL,
  slug text NOT NULL,
  stage_order integer NOT NULL DEFAULT 1,
  description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(exam_id, slug)
);

CREATE TABLE public.exam_eligibility (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  qualification_id uuid REFERENCES public.qualifications(id) ON DELETE SET NULL,
  criterion_title text NOT NULL,
  official_wording text,
  simplified_explanation text NOT NULL,
  min_age integer,
  max_age integer,
  age_relaxation_note text,
  nationality_requirement text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.exam_patterns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  exam_stage_id uuid REFERENCES public.exam_stages(id) ON DELETE SET NULL,
  paper_name text NOT NULL,
  subjects_summary text,
  total_questions integer,
  total_marks numeric(8,2),
  duration_minutes integer,
  negative_marking_note text,
  exam_mode text DEFAULT 'Online CBT',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ============================================================================
-- 2. GOVERNMENT JOB NOTIFICATIONS
-- ============================================================================

CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  full_description_html text NOT NULL DEFAULT '',
  advertisement_number text,
  post_name text,
  organisation_id uuid REFERENCES public.organisations(id) ON DELETE SET NULL,
  recruitment_board_id uuid REFERENCES public.recruitment_boards(id) ON DELETE SET NULL,
  department_id uuid REFERENCES public.departments(id) ON DELETE SET NULL,
  jurisdiction_level text NOT NULL DEFAULT 'central' CHECK (jurisdiction_level IN ('central', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  job_category_id uuid REFERENCES public.job_categories(id) ON DELETE SET NULL,
  employment_type_id uuid REFERENCES public.employment_types(id) ON DELETE SET NULL,
  featured_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  -- Separated publication vs lifecycle statuses (PRD §5.3)
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'scheduled', 'published', 'archived')),
  lifecycle_status text NOT NULL DEFAULT 'application_upcoming' CHECK (
    lifecycle_status IN (
      'application_upcoming',
      'application_open',
      'application_closed',
      'exam_scheduled',
      'admit_card_released',
      'result_published',
      'cancelled'
    )
  ),
  lifecycle_override_reason text,
  -- Core recruitment summary
  total_vacancies integer CHECK (total_vacancies IS NULL OR total_vacancies >= 0),
  vacancy_display_text text,
  qualification_summary text,
  required_experience text,
  age_limit_summary text,
  age_relaxation_summary text,
  salary_pay_scale text,
  job_location text,
  application_mode text DEFAULT 'Online' CHECK (application_mode IN ('Online', 'Offline', 'Email', 'Walk-in', 'Mixed', 'Refer to official notification')),
  selection_process_html text,
  exam_stages_summary text,
  how_to_apply_html text,
  required_documents_html text,
  -- Key indexed dates (date-only where exact, plus display labels)
  notification_release_date date,
  application_opening_date date,
  application_closing_date date,
  exam_date date,
  -- Official source verification (PRD §5.4 & §24.1)
  official_source_id uuid REFERENCES public.official_sources(id) ON DELETE SET NULL,
  source_organisation_name text,
  official_recruitment_url text,
  official_notification_pdf_url text,
  official_application_url text,
  official_corrigendum_url text,
  official_result_url text,
  source_publication_date date,
  last_verified_at timestamptz,
  -- Config & publishing
  section_order jsonb,
  is_featured boolean NOT NULL DEFAULT false,
  published_at timestamptz,
  scheduled_for timestamptz,
  archived_at timestamptz,
  -- SEO
  seo_title text,
  meta_description text,
  canonical_url text,
  og_title text,
  og_description text,
  og_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_notifications_public_list ON public.notifications(publication_status, lifecycle_status, application_closing_date) WHERE archived_at IS NULL;
CREATE INDEX idx_notifications_jurisdiction ON public.notifications(jurisdiction_level, state_id, ut_id) WHERE publication_status = 'published' AND archived_at IS NULL;
CREATE INDEX idx_notifications_category ON public.notifications(job_category_id) WHERE publication_status = 'published' AND archived_at IS NULL;
CREATE INDEX idx_notifications_fts ON public.notifications USING GIN(search_vector);

CREATE TABLE public.notification_qualifications (
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  qualification_id uuid NOT NULL REFERENCES public.qualifications(id) ON DELETE CASCADE,
  PRIMARY KEY (notification_id, qualification_id)
);

CREATE TABLE public.notification_vacancies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  post_name text NOT NULL,
  category_name text NOT NULL DEFAULT 'Total',
  vacancy_count integer CHECK (vacancy_count IS NULL OR vacancy_count >= 0),
  vacancy_note text,
  pay_level text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notification_dates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  event_type text NOT NULL CHECK (
    event_type IN (
      'notification_release',
      'application_opening',
      'application_closing',
      'fee_payment_deadline',
      'correction_window',
      'admit_card',
      'examination',
      'result',
      'other'
    )
  ),
  event_label text NOT NULL,
  exact_date date,
  date_precision text NOT NULL DEFAULT 'exact' CHECK (date_precision IN ('exact', 'approximate', 'tba')),
  display_text text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notification_eligibility (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  post_name text,
  educational_qualification text NOT NULL,
  official_wording text,
  simplified_explanation text,
  min_age integer,
  max_age integer,
  age_relaxation_details text,
  nationality_details text,
  experience_details text,
  additional_conditions text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notification_fees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  applicant_category text NOT NULL,
  fee_amount_inr numeric(10,2),
  fee_display_text text NOT NULL,
  exemption_note text,
  payment_modes text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notification_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  document_type text NOT NULL CHECK (document_type IN ('official_pdf', 'corrigendum', 'syllabus_pdf', 'application_instructions', 'answer_key', 'result', 'other')),
  title text NOT NULL,
  language_label text NOT NULL DEFAULT 'English',
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  external_url text,
  is_downloadable boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.notification_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  update_title text NOT NULL,
  field_changed text,
  previous_value text,
  new_value text,
  reason text NOT NULL,
  source_url text,
  is_public_correction boolean NOT NULL DEFAULT true,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_notification_updates_notif ON public.notification_updates(notification_id, created_at DESC);

CREATE TABLE public.notification_related_content (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  related_type text NOT NULL CHECK (related_type IN ('notification', 'article', 'study_material', 'question_paper', 'course', 'syllabus')),
  related_id uuid NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(notification_id, related_type, related_id)
);

CREATE TABLE public.exam_notifications (
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  notification_id uuid NOT NULL REFERENCES public.notifications(id) ON DELETE CASCADE,
  cycle_year integer,
  is_primary boolean NOT NULL DEFAULT true,
  PRIMARY KEY (exam_id, notification_id)
);

-- Attach updated_at triggers
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'exam_categories', 'exams', 'exam_stages', 'exam_eligibility', 'exam_patterns', 'notifications'
  ]
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

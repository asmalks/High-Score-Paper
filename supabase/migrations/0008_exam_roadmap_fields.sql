-- 0008: Fields for the Complete Exam Roadmap page and the exam comparison tool,
-- plus the full set of exam categories used on the Exams hub.

ALTER TABLE public.exams
  ADD COLUMN IF NOT EXISTS conducting_body_note text,
  ADD COLUMN IF NOT EXISTS frequency_summary text,
  ADD COLUMN IF NOT EXISTS attempts_summary text,
  ADD COLUMN IF NOT EXISTS salary_summary text,
  ADD COLUMN IF NOT EXISTS posts_summary text,
  ADD COLUMN IF NOT EXISTS has_interview boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS interview_html text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS optional_subjects_html text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS cutoffs_html text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS mock_tests_url text,
  ADD COLUMN IF NOT EXISTS last_verified_at timestamptz,
  ADD COLUMN IF NOT EXISTS verified_source_url text;

COMMENT ON COLUMN public.exams.frequency_summary IS 'How often the exam is held, e.g. "Once a year (notification in February)".';
COMMENT ON COLUMN public.exams.attempts_summary IS 'Attempt limits by category, plain language.';
COMMENT ON COLUMN public.exams.salary_summary IS 'Entry pay level / basic pay, plain language.';
COMMENT ON COLUMN public.exams.last_verified_at IS 'When an editor last checked the facts against the official notification.';

ALTER TABLE public.exam_categories
  ADD COLUMN IF NOT EXISTS short_description text,
  ADD COLUMN IF NOT EXISTS who_it_suits text,
  ADD COLUMN IF NOT EXISTS typical_qualification text,
  ADD COLUMN IF NOT EXISTS typical_age text,
  ADD COLUMN IF NOT EXISTS typical_stages text,
  ADD COLUMN IF NOT EXISTS guide_html text NOT NULL DEFAULT '';

INSERT INTO public.exam_categories (name, slug, sort_order) VALUES
  ('UPSC', 'upsc', 1),
  ('SSC', 'ssc', 2),
  ('State PSC', 'state-psc', 3),
  ('Banking & Insurance', 'banking', 4),
  ('Railways', 'railways', 5),
  ('Defence', 'defence', 6),
  ('Teaching', 'teaching', 7),
  ('Police', 'police', 8),
  ('PSU & Engineering', 'psu', 9)
ON CONFLICT (slug) DO NOTHING;

-- 0007: "Report incorrect information" submissions from the public site.
-- Rows are inserted by the server (service role) after validation and spam checks;
-- the public has no direct access. Any active admin can review and resolve them.

CREATE TABLE public.correction_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content_type text NOT NULL CHECK (content_type IN (
    'notification', 'exam', 'syllabus', 'question_paper', 'study_material',
    'article', 'current_affairs', 'gk', 'other'
  )),
  content_id uuid,
  content_title text NOT NULL,
  page_path text NOT NULL,
  field text NOT NULL,
  correct_value text NOT NULL,
  source_url text,
  details text,
  reporter_contact text,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'reviewing', 'fixed', 'rejected')),
  admin_note text,
  resolved_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX correction_reports_status_idx ON public.correction_reports (status, created_at DESC);
CREATE INDEX correction_reports_content_idx ON public.correction_reports (content_type, content_id);

ALTER TABLE public.correction_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage correction reports" ON public.correction_reports
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- ============================================================================
-- 0009 — Exam calendar entries from official annual calendars
-- ============================================================================
-- Most calendar dates come straight from notifications (opening, closing and
-- exam dates). This table holds dates announced before a notification exists:
-- the UPSC and SSC annual calendars, the Kerala PSC exam programme, and so on.

CREATE TABLE public.calendar_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  event_type text NOT NULL DEFAULT 'examination' CHECK (
    event_type IN (
      'notification_release',
      'application_opening',
      'application_closing',
      'admit_card',
      'examination',
      'result',
      'other'
    )
  ),
  event_date date NOT NULL,
  end_date date CHECK (end_date IS NULL OR end_date >= event_date),
  date_precision text NOT NULL DEFAULT 'exact' CHECK (date_precision IN ('exact', 'tentative')),
  jurisdiction_level text NOT NULL DEFAULT 'central' CHECK (jurisdiction_level IN ('central', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  job_category_id uuid REFERENCES public.job_categories(id) ON DELETE SET NULL,
  notification_id uuid REFERENCES public.notifications(id) ON DELETE SET NULL,
  source_name text,
  source_url text,
  note text,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  published_at timestamptz,
  archived_at timestamptz,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_calendar_events_date ON public.calendar_events(event_date) WHERE publication_status = 'published';

CREATE TRIGGER set_calendar_events_updated_at
  BEFORE UPDATE ON public.calendar_events
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.calendar_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published calendar events"
  ON public.calendar_events FOR SELECT
  USING (publication_status = 'published');

CREATE POLICY "Admins manage calendar events"
  ON public.calendar_events FOR ALL
  USING (public.is_active_admin())
  WITH CHECK (public.is_active_admin());

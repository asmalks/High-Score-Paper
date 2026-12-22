-- ============================================================================
-- 0015: Automatic archiving of closed notifications
--
-- Rule (agreed 22 Dec 2026):
--   * Result date known  -> archive 90 days after the result.
--   * Otherwise          -> archive 180 days after the last known date
--                           (closing date, exam date or any dated event),
--                           so the clock restarts whenever something new happens.
--   * Nothing dated      -> 180 days after publishing.
--   * archive_hold_until -> the team can keep a notification live longer.
--
-- Auto-archiving sets archived_at but keeps publication_status = 'published':
-- the page stays readable (with a "closed" notice) and keeps its search ranking,
-- while every list, the sitemap and site search already skip archived rows.
-- A manual archive (publication_status = 'archived') still takes the page down.
-- ============================================================================

ALTER TABLE public.notifications
  ADD COLUMN IF NOT EXISTS archive_hold_until date,
  ADD COLUMN IF NOT EXISTS auto_archived boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.notifications.archive_hold_until IS
  'Do not auto-archive before the day after this date. Set from Admin -> Notifications -> Archiving soon.';
COMMENT ON COLUMN public.notifications.auto_archived IS
  'True when archived_at was set by public.auto_archive_notifications(), not by an editor.';

-- When each published notification is due to be archived, and why.
CREATE OR REPLACE VIEW public.notification_archive_schedule
WITH (security_invoker = true) AS
SELECT
  n.id,
  n.title,
  n.slug,
  n.application_closing_date,
  n.exam_date,
  n.archived_at,
  n.auto_archived,
  n.archive_hold_until,
  d.result_date,
  d.last_event_date,
  CASE WHEN d.result_date IS NOT NULL THEN 'result' WHEN b.last_known IS NOT NULL THEN 'last_date' ELSE 'published' END AS basis,
  GREATEST(
    CASE
      WHEN d.result_date IS NOT NULL THEN d.result_date + 90
      ELSE coalesce(b.last_known, (n.published_at AT TIME ZONE 'Asia/Kolkata')::date, (n.created_at AT TIME ZONE 'Asia/Kolkata')::date) + 180
    END,
    n.archive_hold_until + 1
  ) AS due_date
FROM public.notifications n
LEFT JOIN LATERAL (
  SELECT
    max(nd.exact_date) FILTER (WHERE nd.event_type = 'result') AS result_date,
    max(nd.exact_date) AS last_event_date
  FROM public.notification_dates nd
  WHERE nd.notification_id = n.id
) d ON true
CROSS JOIN LATERAL (
  SELECT GREATEST(n.application_closing_date, n.exam_date, d.last_event_date) AS last_known
) b
WHERE n.publication_status = 'published';

COMMENT ON VIEW public.notification_archive_schedule IS
  'Archive due date per published notification (see migration 0015). Admin use only.';

REVOKE ALL ON public.notification_archive_schedule FROM PUBLIC, anon;
GRANT SELECT ON public.notification_archive_schedule TO authenticated, service_role;

-- Archives everything that is due. Returns how many rows it archived.
CREATE OR REPLACE FUNCTION public.auto_archive_notifications()
RETURNS integer
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
  v_count integer;
BEGIN
  WITH due AS (
    SELECT s.id, s.title, s.basis, s.due_date
      FROM public.notification_archive_schedule s
     WHERE s.archived_at IS NULL
       AND s.due_date <= v_today
  ), archived AS (
    UPDATE public.notifications n
       SET archived_at = now(), auto_archived = true
      FROM due
     WHERE n.id = due.id
    RETURNING n.id, due.title, due.basis, due.due_date
  ), logged AS (
    INSERT INTO public.audit_logs (action, entity_type, entity_id, summary, after_data)
    SELECT 'auto_archive', 'notification', a.id,
           'Auto-archived: ' || a.title,
           jsonb_build_object('basis', a.basis, 'due_date', a.due_date)
      FROM archived a
    RETURNING 1
  )
  SELECT count(*) INTO v_count FROM logged;
  RETURN v_count;
END;
$$;

REVOKE ALL ON FUNCTION public.auto_archive_notifications() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.auto_archive_notifications() TO service_role;

-- Run it every day at 02:00 IST (20:30 UTC) where pg_cron exists (Supabase).
-- Skipped silently elsewhere, e.g. the PGlite test database.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_available_extensions WHERE name = 'pg_cron') THEN
    CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
    PERFORM cron.schedule('auto-archive-notifications', '30 20 * * *', 'SELECT public.auto_archive_notifications();');
  END IF;
END
$$;

-- ============================================================================
-- 0012 — Security hardening (roadmap P0.1)
--   1. Rate limits stored in Postgres: shared by every server and kept across restarts.
--   2. save_notification(): a notification and all its rows saved in one transaction.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. Rate limits
-- ---------------------------------------------------------------------------
CREATE TABLE public.rate_limit_hits (
  key text NOT NULL,
  hit_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX idx_rate_limit_hits_key ON public.rate_limit_hits (key, hit_at);

-- No policies: nobody reads or writes this table directly. Only the function below touches it.
ALTER TABLE public.rate_limit_hits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.rate_limit_hits FROM PUBLIC, anon, authenticated;

-- Returns true when the caller is over the limit (and records nothing); otherwise records the hit.
CREATE OR REPLACE FUNCTION public.hit_rate_limit(p_key text, p_max integer, p_window_seconds integer)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  IF p_key IS NULL OR length(p_key) > 200 OR p_max < 1 OR p_window_seconds < 1 THEN
    RAISE EXCEPTION 'invalid rate limit arguments';
  END IF;

  -- Serialise hits for one key so two requests can't both slip under the limit.
  PERFORM pg_advisory_xact_lock(hashtext(p_key));

  DELETE FROM public.rate_limit_hits
   WHERE key = p_key AND hit_at < clock_timestamp() - make_interval(secs => p_window_seconds);

  SELECT count(*) INTO v_count FROM public.rate_limit_hits WHERE key = p_key;
  IF v_count >= p_max THEN
    RETURN true;
  END IF;

  INSERT INTO public.rate_limit_hits (key) VALUES (p_key);

  -- Occasional sweep of other keys' old rows keeps the table small.
  IF random() < 0.01 THEN
    DELETE FROM public.rate_limit_hits WHERE hit_at < clock_timestamp() - interval '1 day';
  END IF;
  RETURN false;
END;
$$;

REVOKE ALL ON FUNCTION public.hit_rate_limit(text, integer, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.hit_rate_limit(text, integer, integer) TO service_role;

-- ---------------------------------------------------------------------------
-- 2. Save a notification and its rows in one transaction
-- ---------------------------------------------------------------------------
-- p_id       NULL to create, or the notification to update.
-- p_record   Notification columns to write. Only real, editable columns are used; others are ignored.
-- p_children Optional keys, each replacing that set completely when present:
--            vacancies, dates, fees, eligibility, documents (arrays of objects),
--            qualification_ids (array of uuids), linked_exam_id (uuid or null).
-- p_update   Optional public update-history entry.
-- SECURITY INVOKER: runs with the caller's own permissions, so row-level security still applies.
-- Any failure rolls back everything, including the notification itself.
CREATE OR REPLACE FUNCTION public.save_notification(
  p_id uuid,
  p_record jsonb,
  p_children jsonb DEFAULT '{}'::jsonb,
  p_update jsonb DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  v_id uuid := p_id;
  v_cols text;
  v_protected text[] := ARRAY['id', 'created_at', 'updated_at', 'search_vector'];
BEGIN
  IF p_record IS NULL OR jsonb_typeof(p_record) <> 'object' THEN
    RAISE EXCEPTION 'p_record must be a JSON object';
  END IF;

  SELECT string_agg(quote_ident(a.attname), ', ' ORDER BY a.attnum)
    INTO v_cols
    FROM pg_attribute a
   WHERE a.attrelid = 'public.notifications'::regclass
     AND a.attnum > 0
     AND NOT a.attisdropped
     AND a.attgenerated = ''
     AND NOT (a.attname = ANY (v_protected))
     AND p_record ? a.attname;

  IF v_id IS NULL THEN
    IF v_cols IS NULL THEN
      RAISE EXCEPTION 'Nothing to save';
    END IF;
    EXECUTE format(
      'INSERT INTO public.notifications (%1$s) SELECT %1$s FROM jsonb_populate_record(NULL::public.notifications, $1) RETURNING id',
      v_cols
    ) USING p_record INTO v_id;
  ELSIF v_cols IS NOT NULL THEN
    EXECUTE format(
      'UPDATE public.notifications SET (%1$s) = (SELECT %1$s FROM jsonb_populate_record(NULL::public.notifications, $1)) WHERE id = $2',
      v_cols
    ) USING p_record, v_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Notification % not found', v_id USING ERRCODE = 'P0002';
    END IF;
  ELSIF NOT EXISTS (SELECT 1 FROM public.notifications WHERE id = v_id) THEN
    RAISE EXCEPTION 'Notification % not found', v_id USING ERRCODE = 'P0002';
  END IF;

  p_children := coalesce(p_children, '{}'::jsonb);

  IF p_children ? 'vacancies' THEN
    DELETE FROM public.notification_vacancies WHERE notification_id = v_id;
    INSERT INTO public.notification_vacancies (notification_id, post_name, category_name, vacancy_count, vacancy_note, pay_level, sort_order)
    SELECT v_id, x.post_name, coalesce(nullif(x.category_name, ''), 'Total'), x.vacancy_count, x.vacancy_note, x.pay_level, (e.ord - 1)::integer
      FROM jsonb_array_elements(coalesce(p_children->'vacancies', '[]')) WITH ORDINALITY AS e(item, ord),
           LATERAL jsonb_to_record(e.item) AS x(post_name text, category_name text, vacancy_count integer, vacancy_note text, pay_level text);
  END IF;

  IF p_children ? 'dates' THEN
    DELETE FROM public.notification_dates WHERE notification_id = v_id;
    INSERT INTO public.notification_dates (notification_id, event_type, event_label, exact_date, date_precision, display_text, sort_order)
    SELECT v_id, coalesce(x.event_type, 'other'), x.event_label, x.exact_date, coalesce(x.date_precision, 'exact'),
           coalesce(x.display_text, 'To be announced'), (e.ord - 1)::integer
      FROM jsonb_array_elements(coalesce(p_children->'dates', '[]')) WITH ORDINALITY AS e(item, ord),
           LATERAL jsonb_to_record(e.item) AS x(event_type text, event_label text, exact_date date, date_precision text, display_text text);
  END IF;

  IF p_children ? 'fees' THEN
    DELETE FROM public.notification_fees WHERE notification_id = v_id;
    INSERT INTO public.notification_fees (notification_id, applicant_category, fee_amount_inr, fee_display_text, exemption_note, sort_order)
    SELECT v_id, x.applicant_category, x.fee_amount_inr, coalesce(x.fee_display_text, 'Refer to official notification'), x.exemption_note, (e.ord - 1)::integer
      FROM jsonb_array_elements(coalesce(p_children->'fees', '[]')) WITH ORDINALITY AS e(item, ord),
           LATERAL jsonb_to_record(e.item) AS x(applicant_category text, fee_amount_inr numeric, fee_display_text text, exemption_note text);
  END IF;

  IF p_children ? 'eligibility' THEN
    DELETE FROM public.notification_eligibility WHERE notification_id = v_id;
    INSERT INTO public.notification_eligibility (notification_id, post_name, educational_qualification, official_wording, simplified_explanation, sort_order)
    SELECT v_id, x.post_name, coalesce(x.educational_qualification, 'Refer to official notification'), x.official_wording, x.simplified_explanation, (e.ord - 1)::integer
      FROM jsonb_array_elements(coalesce(p_children->'eligibility', '[]')) WITH ORDINALITY AS e(item, ord),
           LATERAL jsonb_to_record(e.item) AS x(post_name text, educational_qualification text, official_wording text, simplified_explanation text);
  END IF;

  IF p_children ? 'documents' THEN
    DELETE FROM public.notification_documents WHERE notification_id = v_id;
    INSERT INTO public.notification_documents (notification_id, document_type, title, language_label, external_url, media_asset_id, sort_order)
    SELECT v_id, coalesce(x.document_type, 'official_pdf'), coalesce(x.title, 'Official document'), coalesce(x.language_label, 'English'),
           x.external_url, x.media_asset_id, (e.ord - 1)::integer
      FROM jsonb_array_elements(coalesce(p_children->'documents', '[]')) WITH ORDINALITY AS e(item, ord),
           LATERAL jsonb_to_record(e.item) AS x(document_type text, title text, language_label text, external_url text, media_asset_id uuid);
  END IF;

  IF p_children ? 'qualification_ids' THEN
    DELETE FROM public.notification_qualifications WHERE notification_id = v_id;
    INSERT INTO public.notification_qualifications (notification_id, qualification_id)
    SELECT DISTINCT v_id, q::uuid FROM jsonb_array_elements_text(coalesce(p_children->'qualification_ids', '[]')) AS q;
  END IF;

  IF p_children ? 'linked_exam_id' THEN
    DELETE FROM public.exam_notifications WHERE notification_id = v_id;
    IF nullif(p_children->>'linked_exam_id', '') IS NOT NULL THEN
      INSERT INTO public.exam_notifications (exam_id, notification_id, cycle_year)
      VALUES ((p_children->>'linked_exam_id')::uuid, v_id, extract(year FROM now())::integer);
    END IF;
  END IF;

  IF p_update IS NOT NULL AND jsonb_typeof(p_update) = 'object' THEN
    INSERT INTO public.notification_updates (notification_id, update_title, field_changed, previous_value, new_value, reason, source_url, is_public_correction, updated_by)
    SELECT v_id, coalesce(x.update_title, 'Notification details updated'), x.field_changed, x.previous_value, x.new_value, x.reason, x.source_url,
           coalesce(x.is_public_correction, true), x.updated_by
      FROM jsonb_to_record(p_update)
           AS x(update_title text, field_changed text, previous_value text, new_value text, reason text, source_url text, is_public_correction boolean, updated_by uuid);
  END IF;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.save_notification(uuid, jsonb, jsonb, jsonb) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_notification(uuid, jsonb, jsonb, jsonb) TO authenticated, service_role;

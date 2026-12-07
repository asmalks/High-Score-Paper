-- Migration 0004: Business & Marketing Tables, Full-Text Search & Complete RLS Policies

-- ============================================================================
-- 1. BUSINESS, LEAD GENERATION, COURSES & ADVERTISEMENTS
-- ============================================================================

CREATE TABLE public.lead_campaigns (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  heading text NOT NULL DEFAULT 'Get Free Exam Guidance',
  subheading text,
  cta_label text NOT NULL DEFAULT 'Request Free Consultation',
  enabled_fields jsonb NOT NULL DEFAULT '{"email": true, "qualification": true, "state": true, "preferred_language": false, "preparation_stage": true, "message": true}'::jsonb,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id uuid REFERENCES public.lead_campaigns(id) ON DELETE SET NULL,
  name text NOT NULL,
  mobile_number text NOT NULL,
  email text,
  target_exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  target_exam_text text NOT NULL,
  qualification text,
  state_name text,
  preferred_language text,
  preparation_stage text,
  message text,
  source_page text NOT NULL,
  utm_source text,
  utm_medium text,
  utm_campaign text,
  consent_given boolean NOT NULL DEFAULT false CHECK (consent_given = true),
  consent_timestamp timestamptz NOT NULL DEFAULT timezone('utc', now()),
  follow_up_status text NOT NULL DEFAULT 'new' CHECK (follow_up_status IN ('new', 'contacted', 'qualified', 'enrolled', 'closed', 'spam')),
  integration_status text NOT NULL DEFAULT 'pending' CHECK (integration_status IN ('pending', 'not_configured', 'synced', 'failed')),
  internal_notes text,
  ip_hash text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_leads_created ON public.leads(created_at DESC);
CREATE INDEX idx_leads_status ON public.leads(follow_up_status, campaign_id);

CREATE TABLE public.courses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  short_description text NOT NULL DEFAULT '',
  full_description_html text NOT NULL DEFAULT '',
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  delivery_mode text DEFAULT 'Online Live + Recorded',
  duration_label text,
  language_label text DEFAULT 'English',
  cta_label text NOT NULL DEFAULT 'Enquire Now',
  cta_url text,
  thumbnail_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  is_featured boolean NOT NULL DEFAULT false,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  sort_order integer NOT NULL DEFAULT 0,
  seo_title text,
  meta_description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.promotional_banners (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  placement_context text NOT NULL DEFAULT 'global' CHECK (placement_context IN ('homepage', 'notification', 'exam', 'syllabus', 'article', 'current_affairs', 'global')),
  course_id uuid REFERENCES public.courses(id) ON DELETE SET NULL,
  primary_cta_label text NOT NULL DEFAULT 'Explore Courses',
  primary_cta_url text NOT NULL DEFAULT '/courses',
  secondary_cta_label text DEFAULT 'Talk to a Mentor',
  secondary_cta_url text DEFAULT '/contact',
  banner_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  priority integer NOT NULL DEFAULT 0,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.advertisement_placements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot_key text NOT NULL UNIQUE CHECK (
    slot_key IN (
      'homepage_banner',
      'sidebar_ad',
      'in_content_ad',
      'listing_page_ad',
      'article_ad',
      'footer_promo_banner',
      'sponsored_content',
      'external_network_slot'
    )
  ),
  name text NOT NULL,
  description text,
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.advertisements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  placement_id uuid NOT NULL REFERENCES public.advertisement_placements(id) ON DELETE CASCADE,
  campaign_name text NOT NULL,
  campaign_identifier text,
  ad_title text NOT NULL,
  description text,
  desktop_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  mobile_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  destination_url text NOT NULL,
  is_sponsored boolean NOT NULL DEFAULT true,
  sponsor_label text NOT NULL DEFAULT 'Sponsored',
  device_visibility text NOT NULL DEFAULT 'all' CHECK (device_visibility IN ('all', 'desktop', 'mobile')),
  priority integer NOT NULL DEFAULT 0,
  start_date date,
  end_date date,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Attach updated_at triggers
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'lead_campaigns', 'leads', 'courses', 'promotional_banners',
    'advertisement_placements', 'advertisements'
  ]
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

-- ============================================================================
-- 2. POSTGRESQL FULL-TEXT SEARCH VECTORS & GLOBAL SEARCH RPC
-- ============================================================================

CREATE OR REPLACE FUNCTION public.update_search_vector_notifications()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  NEW.search_vector :=
    setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(NEW.post_name, '') || ' ' || coalesce(NEW.advertisement_number, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(NEW.short_description, '') || ' ' || coalesce(NEW.source_organisation_name, '') || ' ' || coalesce(NEW.qualification_summary, '')), 'C');
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_notifications_fts BEFORE INSERT OR UPDATE ON public.notifications
FOR EACH ROW EXECUTE FUNCTION public.update_search_vector_notifications();

CREATE OR REPLACE FUNCTION public.update_search_vector_title_desc()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'exams' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '') || ' ' || coalesce(NEW.short_name, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.qualification_summary, '')), 'B');
  ELSIF TG_TABLE_NAME = 'organisations' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.name, '') || ' ' || coalesce(NEW.short_name, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.description, '')), 'C');
  ELSIF TG_TABLE_NAME = 'syllabuses' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.official_syllabus_reference, '')), 'C');
  ELSIF TG_TABLE_NAME = 'syllabus_subjects' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.description, '')), 'C');
  ELSIF TG_TABLE_NAME = 'syllabus_topics' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.official_syllabus_reference, '')), 'C');
  ELSIF TG_TABLE_NAME = 'question_papers' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.description, '')), 'C');
  ELSIF TG_TABLE_NAME = 'study_materials' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.description, '') || ' ' || coalesce(NEW.resource_category, '')), 'B');
  ELSIF TG_TABLE_NAME = 'articles' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.excerpt, '')), 'B');
  ELSIF TG_TABLE_NAME = 'current_affairs' THEN
    NEW.search_vector := setweight(to_tsvector('english', coalesce(NEW.title, '')), 'A') ||
                         setweight(to_tsvector('english', coalesce(NEW.short_explanation, '') || ' ' || coalesce(NEW.exam_relevance, '')), 'B');
  END IF;
  RETURN NEW;
END;
$$;

DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'exams', 'organisations', 'syllabuses', 'syllabus_subjects',
    'syllabus_topics', 'question_papers', 'study_materials', 'articles', 'current_affairs'
  ]
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_fts BEFORE INSERT OR UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.update_search_vector_title_desc();', tbl, tbl);
  END LOOP;
END $$;

-- Trigram indexes for typo tolerance & prefix autocomplete
CREATE INDEX idx_notifications_title_trgm ON public.notifications USING GIN (title gin_trgm_ops);
CREATE INDEX idx_exams_title_trgm ON public.exams USING GIN (title gin_trgm_ops);
CREATE INDEX idx_articles_title_trgm ON public.articles USING GIN (title gin_trgm_ops);

-- Global Search RPC across all public published entities
CREATE OR REPLACE FUNCTION public.global_search(search_query text, limit_per_group integer DEFAULT 8)
RETURNS TABLE (
  result_group text,
  id uuid,
  title text,
  slug text,
  url_path text,
  subtitle text,
  rank real
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
AS $$
DECLARE
  clean_q text := trim(coalesce(search_query, ''));
  tsq tsquery;
BEGIN
  IF length(clean_q) < 2 THEN
    RETURN;
  END IF;

  tsq := websearch_to_tsquery('english', clean_q);

  -- 1. Government Jobs / Notifications
  RETURN QUERY
  SELECT
    'Government Jobs'::text,
    n.id,
    n.title,
    n.slug,
    '/notifications/' || n.slug,
    coalesce(n.source_organisation_name, n.short_description),
    GREATEST(ts_rank(n.search_vector, tsq), similarity(n.title, clean_q))::real AS r
  FROM public.notifications n
  WHERE n.publication_status = 'published'
    AND n.archived_at IS NULL
    AND (n.search_vector @@ tsq OR n.title ILIKE '%' || clean_q || '%' OR similarity(n.title, clean_q) > 0.22)
  ORDER BY r DESC, n.published_at DESC NULLS LAST
  LIMIT limit_per_group;

  -- 2. Examinations
  RETURN QUERY
  SELECT
    'Examinations'::text,
    e.id,
    e.title,
    e.slug,
    '/exams/' || e.slug,
    coalesce(e.short_name, e.qualification_summary, 'Examination Profile'),
    GREATEST(ts_rank(e.search_vector, tsq), similarity(e.title, clean_q))::real AS r
  FROM public.exams e
  WHERE e.publication_status = 'published'
    AND e.archived_at IS NULL
    AND (e.search_vector @@ tsq OR e.title ILIKE '%' || clean_q || '%' OR similarity(e.title, clean_q) > 0.22)
  ORDER BY r DESC
  LIMIT limit_per_group;

  -- 3. Syllabus Topics & Subjects
  RETURN QUERY
  SELECT
    'Syllabus'::text,
    t.id,
    e.title || ' — ' || s.title || ': ' || t.title,
    t.slug,
    '/exams/' || e.slug || '/syllabus/' || s.slug || '/' || t.slug,
    coalesce(t.official_syllabus_reference, 'Syllabus Topic'),
    ts_rank(t.search_vector, tsq)::real AS r
  FROM public.syllabus_topics t
  JOIN public.syllabus_subjects s ON s.id = t.subject_id
  JOIN public.syllabuses sy ON sy.id = s.syllabus_id
  JOIN public.exams e ON e.id = sy.exam_id
  WHERE sy.publication_status = 'published'
    AND sy.archived_at IS NULL
    AND t.publication_status = 'published'
    AND (t.search_vector @@ tsq OR t.title ILIKE '%' || clean_q || '%')
  ORDER BY r DESC
  LIMIT limit_per_group;

  -- 4. Study Materials & PYQs
  RETURN QUERY
  SELECT
    'Study Materials'::text,
    sm.id,
    sm.title,
    sm.slug,
    '/study-materials/' || sm.slug,
    sm.resource_category,
    ts_rank(sm.search_vector, tsq)::real AS r
  FROM public.study_materials sm
  WHERE sm.publication_status = 'published'
    AND sm.archived_at IS NULL
    AND (sm.search_vector @@ tsq OR sm.title ILIKE '%' || clean_q || '%')
  ORDER BY r DESC
  LIMIT limit_per_group;

  -- 5. Articles & Guides
  RETURN QUERY
  SELECT
    'Articles'::text,
    a.id,
    a.title,
    a.slug,
    '/articles/' || a.slug,
    a.excerpt,
    GREATEST(ts_rank(a.search_vector, tsq), similarity(a.title, clean_q))::real AS r
  FROM public.articles a
  WHERE a.publication_status = 'published'
    AND a.archived_at IS NULL
    AND (a.search_vector @@ tsq OR a.title ILIKE '%' || clean_q || '%')
  ORDER BY r DESC, a.published_at DESC NULLS LAST
  LIMIT limit_per_group;

  -- 6. Current Affairs
  RETURN QUERY
  SELECT
    'Current Affairs'::text,
    ca.id,
    ca.title,
    ca.slug,
    '/current-affairs/' || ca.slug,
    to_char(ca.affairs_date, 'DD Mon YYYY'),
    ts_rank(ca.search_vector, tsq)::real AS r
  FROM public.current_affairs ca
  WHERE ca.publication_status = 'published'
    AND ca.archived_at IS NULL
    AND (ca.search_vector @@ tsq OR ca.title ILIKE '%' || clean_q || '%')
  ORDER BY r DESC, ca.affairs_date DESC
  LIMIT limit_per_group;
END;
$$;

-- ============================================================================
-- 3. ROW LEVEL SECURITY (RLS) HELPERS & POLICIES
-- ============================================================================

CREATE OR REPLACE FUNCTION public.is_active_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.id = auth.uid()
      AND au.is_active = true
  );
$$;

CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    JOIN public.admin_roles ar ON ar.id = au.role_id
    WHERE au.id = auth.uid()
      AND au.is_active = true
      AND ar.slug = 'super_admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.admin_has_permission(perm_key text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.is_super_admin() OR EXISTS (
    SELECT 1
    FROM public.admin_users au
    JOIN public.admin_permissions ap ON ap.admin_user_id = au.id
    WHERE au.id = auth.uid()
      AND au.is_active = true
      AND (
        (perm_key = 'can_publish' AND ap.can_publish = true) OR
        (perm_key = 'can_archive' AND ap.can_archive = true) OR
        (perm_key = 'can_manage_leads' AND ap.can_manage_leads = true) OR
        (perm_key = 'can_manage_ads' AND ap.can_manage_ads = true) OR
        (perm_key = 'can_manage_seo' AND ap.can_manage_seo = true) OR
        (perm_key = 'can_manage_homepage' AND ap.can_manage_homepage = true)
      )
  );
$$;

-- Enable RLS on ALL tables
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY;', r.tablename);
  END LOOP;
END $$;

-- ---- RBAC & System Policies ----
CREATE POLICY "Admins read own or all roles" ON public.admin_roles FOR SELECT USING (public.is_active_admin());
CREATE POLICY "Super admins manage roles" ON public.admin_roles FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admins read own profile or super admin reads all" ON public.admin_users
  FOR SELECT USING (id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Super admins manage admin users" ON public.admin_users
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Admins read own permissions or super admin reads all" ON public.admin_permissions
  FOR SELECT USING (admin_user_id = auth.uid() OR public.is_super_admin());
CREATE POLICY "Super admins manage permissions" ON public.admin_permissions
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Super admins read audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_super_admin());
CREATE POLICY "Active admins insert audit logs" ON public.audit_logs
  FOR INSERT WITH CHECK (public.is_active_admin());

CREATE POLICY "Public reads website settings" ON public.website_settings FOR SELECT USING (true);
CREATE POLICY "Super admins update website settings" ON public.website_settings
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public reads active navigation" ON public.navigation_items
  FOR SELECT USING (is_active = true OR public.is_active_admin());
CREATE POLICY "Super admins manage navigation" ON public.navigation_items
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

CREATE POLICY "Public reads enabled homepage sections" ON public.homepage_sections
  FOR SELECT USING (is_enabled = true OR public.is_active_admin());
CREATE POLICY "Permitted admins manage homepage sections" ON public.homepage_sections
  FOR ALL USING (public.admin_has_permission('can_manage_homepage'))
  WITH CHECK (public.admin_has_permission('can_manage_homepage'));

CREATE POLICY "Public reads published cms pages" ON public.cms_pages
  FOR SELECT USING (publication_status = 'published' OR public.is_active_admin());
CREATE POLICY "Super admins manage cms pages" ON public.cms_pages
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- ---- Public Taxonomy Read + Admin Write ----
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'states', 'union_territories', 'organisations', 'recruitment_boards', 'departments',
    'job_categories', 'qualifications', 'employment_types', 'official_sources',
    'exam_categories', 'article_categories', 'article_tags', 'current_affairs_categories',
    'authors', 'redirects', 'seo_metadata', 'content_relationships', 'advertisement_placements'
  ]
  LOOP
    EXECUTE format('CREATE POLICY "Public reads %I" ON public.%I FOR SELECT USING (true);', tbl, tbl);
    EXECUTE format('CREATE POLICY "Admins manage %I" ON public.%I FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());', tbl, tbl);
  END LOOP;
END $$;

-- ---- Media & Revisions ----
CREATE POLICY "Public reads public media assets" ON public.media_assets
  FOR SELECT USING (bucket IN ('public-media', 'public-resources') OR public.is_active_admin());
CREATE POLICY "Admins manage media assets" ON public.media_assets
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Admins manage content revisions" ON public.content_revisions
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- ---- Publishable Core Tables (Public sees published & unarchived; Admins see all) ----
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'notifications', 'exams', 'syllabuses', 'question_papers',
    'study_materials', 'articles', 'current_affairs', 'monthly_current_affairs', 'courses'
  ]
  LOOP
    EXECUTE format(
      'CREATE POLICY "Public reads published %I" ON public.%I FOR SELECT USING (publication_status = ''published'' OR public.is_active_admin());',
      tbl, tbl
    );
    EXECUTE format(
      'CREATE POLICY "Admins insert %I" ON public.%I FOR INSERT WITH CHECK (public.is_active_admin());',
      tbl, tbl
    );
    EXECUTE format(
      'CREATE POLICY "Admins update %I" ON public.%I FOR UPDATE USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());',
      tbl, tbl
    );
    EXECUTE format(
      'CREATE POLICY "Permitted admins delete %I" ON public.%I FOR DELETE USING (public.admin_has_permission(''can_archive''));',
      tbl, tbl
    );
  END LOOP;
END $$;

-- ---- Child Tables inheriting visibility ----
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'notification_qualifications', 'notification_vacancies', 'notification_dates',
    'notification_eligibility', 'notification_fees', 'notification_documents',
    'notification_updates', 'notification_related_content', 'exam_notifications',
    'exam_stages', 'exam_eligibility', 'exam_patterns',
    'syllabus_subjects', 'syllabus_units', 'syllabus_topics', 'syllabus_subtopics', 'syllabus_resources',
    'question_paper_files', 'question_paper_topics', 'article_tag_map', 'article_exam_map'
  ]
  LOOP
    EXECUTE format('CREATE POLICY "Public reads %I" ON public.%I FOR SELECT USING (true);', tbl, tbl);
    EXECUTE format('CREATE POLICY "Admins manage %I" ON public.%I FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());', tbl, tbl);
  END LOOP;
END $$;

CREATE POLICY "Public reads published faqs" ON public.faqs
  FOR SELECT USING (is_published = true OR public.is_active_admin());
CREATE POLICY "Admins manage faqs" ON public.faqs
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- ---- Leads, Campaigns, Promos & Ads ----
CREATE POLICY "Public reads active lead campaigns" ON public.lead_campaigns
  FOR SELECT USING (is_active = true OR public.is_active_admin());
CREATE POLICY "Super admins manage lead campaigns" ON public.lead_campaigns
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());

-- Leads contain PII: NEVER publicly selectable! Inserted only via validated server API using service role or restricted policy.
CREATE POLICY "Permitted admins read leads" ON public.leads
  FOR SELECT USING (public.admin_has_permission('can_manage_leads'));
CREATE POLICY "Permitted admins update leads" ON public.leads
  FOR UPDATE USING (public.admin_has_permission('can_manage_leads'))
  WITH CHECK (public.admin_has_permission('can_manage_leads'));
CREATE POLICY "Super admins delete leads" ON public.leads
  FOR DELETE USING (public.is_super_admin());

CREATE POLICY "Public reads active banners" ON public.promotional_banners
  FOR SELECT USING (is_active = true OR public.is_active_admin());
CREATE POLICY "Admins manage banners" ON public.promotional_banners
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

CREATE POLICY "Public reads active advertisements" ON public.advertisements
  FOR SELECT USING (is_active = true OR public.is_active_admin());
CREATE POLICY "Permitted admins manage advertisements" ON public.advertisements
  FOR ALL USING (public.admin_has_permission('can_manage_ads'))
  WITH CHECK (public.admin_has_permission('can_manage_ads'));

-- Future isolated tables: admin-only
CREATE POLICY "Super admins manage translations" ON public.translations
  FOR ALL USING (public.is_super_admin()) WITH CHECK (public.is_super_admin());
CREATE POLICY "Admins manage source monitoring logs" ON public.source_monitoring_logs
  FOR ALL USING (public.is_active_admin()) WITH CHECK (public.is_active_admin());

-- ============================================================================
-- 4. SUPABASE STORAGE BUCKETS & POLICIES
-- ============================================================================
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('public-media', 'public-media', true, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('public-resources', 'public-resources', true, 52428800, ARRAY['application/pdf']),
  ('restricted-admin', 'restricted-admin', false, 52428800, ARRAY['application/pdf', 'text/csv', 'application/json']),
  ('temp-uploads', 'temp-uploads', false, 52428800, ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'text/csv'])
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public read public-media and public-resources"
ON storage.objects FOR SELECT
USING (bucket_id IN ('public-media', 'public-resources'));

CREATE POLICY "Active admins manage storage objects"
ON storage.objects FOR ALL
USING (public.is_active_admin())
WITH CHECK (public.is_active_admin());

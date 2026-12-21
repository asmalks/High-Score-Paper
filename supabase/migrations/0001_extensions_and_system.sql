-- Migration 0001: Extensions, System RBAC, Geography, Taxonomies & Shared Infrastructure
-- Platform: Government Jobs, Examination Information & Preparation Resource Platform

CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Common trigger to maintain updated_at UTC timestamps
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- ============================================================================
-- 1. SYSTEM & ADMINISTRATION
-- ============================================================================

CREATE TABLE public.admin_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE CHECK (slug IN ('super_admin', 'content_manager')),
  name text NOT NULL,
  description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.admin_users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id uuid NOT NULL REFERENCES public.admin_roles(id),
  full_name text NOT NULL,
  email text NOT NULL UNIQUE,
  is_active boolean NOT NULL DEFAULT true,
  mfa_required boolean NOT NULL DEFAULT false,
  last_login_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.admin_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid NOT NULL UNIQUE REFERENCES public.admin_users(id) ON DELETE CASCADE,
  can_publish boolean NOT NULL DEFAULT false,
  can_archive boolean NOT NULL DEFAULT false,
  can_manage_leads boolean NOT NULL DEFAULT true,
  can_manage_ads boolean NOT NULL DEFAULT false,
  can_manage_seo boolean NOT NULL DEFAULT true,
  can_manage_homepage boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_user_id uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  actor_email text,
  action text NOT NULL,
  entity_type text NOT NULL,
  entity_id uuid,
  summary text,
  before_data jsonb,
  after_data jsonb,
  ip_address text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_audit_logs_entity ON public.audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_logs_created_at ON public.audit_logs(created_at DESC);

CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket text NOT NULL CHECK (bucket IN ('public-media', 'public-resources', 'restricted-admin', 'temp-uploads')),
  storage_path text NOT NULL,
  public_url text,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  file_size_bytes bigint NOT NULL CHECK (file_size_bytes >= 0),
  checksum_sha256 text,
  asset_category text NOT NULL DEFAULT 'general' CHECK (asset_category IN ('image', 'pdf', 'document', 'logo', 'social_image', 'ad_creative', 'general')),
  alt_text text,
  caption text,
  description text,
  width integer,
  height integer,
  uploaded_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(bucket, storage_path)
);

CREATE INDEX idx_media_assets_checksum ON public.media_assets(checksum_sha256) WHERE checksum_sha256 IS NOT NULL;
CREATE INDEX idx_media_assets_category ON public.media_assets(asset_category);

CREATE TABLE public.website_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text NOT NULL UNIQUE DEFAULT 'global',
  site_name text NOT NULL DEFAULT 'High Score Paper',
  site_tagline text NOT NULL DEFAULT 'Government jobs, checked against the official PDF',
  site_description text NOT NULL DEFAULT 'Verified government job notifications, examination profiles, syllabuses, previous-year question papers, and preparation resources across India.',
  logo_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  favicon_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  default_og_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  contact_email text,
  contact_phone text,
  contact_address text,
  social_links jsonb NOT NULL DEFAULT '{}'::jsonb,
  default_language text NOT NULL DEFAULT 'en',
  timezone text NOT NULL DEFAULT 'Asia/Kolkata',
  primary_color text NOT NULL DEFAULT '#1E3A8A',
  secondary_color text NOT NULL DEFAULT '#059669',
  global_banner_enabled boolean NOT NULL DEFAULT false,
  global_banner_text text,
  global_banner_url text,
  default_seo_title_pattern text NOT NULL DEFAULT '{{title}} | {{site_name}}',
  default_meta_description text,
  default_robots_directive text NOT NULL DEFAULT 'index,follow',
  sitemap_enabled boolean NOT NULL DEFAULT true,
  ga4_measurement_id text,
  gsc_verification_code text,
  email_alerts_enabled boolean NOT NULL DEFAULT false,
  lead_alert_emails text[] NOT NULL DEFAULT '{}'::text[],
  footer_config jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.navigation_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  location text NOT NULL CHECK (location IN ('header', 'footer_primary', 'footer_legal', 'footer_categories')),
  parent_id uuid REFERENCES public.navigation_items(id) ON DELETE CASCADE,
  label text NOT NULL,
  href text NOT NULL,
  description text,
  is_external boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_navigation_items_location ON public.navigation_items(location, sort_order) WHERE is_active = true;

CREATE TABLE public.homepage_sections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  section_key text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  cta_label text,
  cta_href text,
  config jsonb NOT NULL DEFAULT '{}'::jsonb,
  sort_order integer NOT NULL DEFAULT 0,
  is_enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.cms_pages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  summary text,
  body_html text NOT NULL DEFAULT '',
  publication_status text NOT NULL DEFAULT 'published' CHECK (publication_status IN ('draft', 'under_review', 'scheduled', 'published', 'archived')),
  published_at timestamptz DEFAULT timezone('utc', now()),
  seo_title text,
  meta_description text,
  canonical_url text,
  og_title text,
  og_description text,
  og_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ============================================================================
-- 2. GEOGRAPHIC & RECRUITMENT TAXONOMIES
-- ============================================================================

CREATE TABLE public.states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  psc_name text,
  description text,
  seo_title text,
  meta_description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.union_territories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  code text NOT NULL UNIQUE,
  authority_name text,
  description text,
  seo_title text,
  meta_description text,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.organisations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  short_name text,
  slug text NOT NULL UNIQUE,
  jurisdiction_level text NOT NULL CHECK (jurisdiction_level IN ('central', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  official_website text,
  description text,
  logo_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_organisations_level ON public.organisations(jurisdiction_level, is_active);
CREATE INDEX idx_organisations_fts ON public.organisations USING GIN(search_vector);

CREATE TABLE public.recruitment_boards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid REFERENCES public.organisations(id) ON DELETE SET NULL,
  name text NOT NULL,
  short_name text,
  slug text NOT NULL UNIQUE,
  jurisdiction_level text NOT NULL CHECK (jurisdiction_level IN ('central', 'state', 'ut')),
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  official_website text,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.departments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid REFERENCES public.organisations(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.job_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  jurisdiction_scope text NOT NULL DEFAULT 'both' CHECK (jurisdiction_scope IN ('central', 'state', 'ut', 'both')),
  description text,
  icon_name text,
  sort_order integer NOT NULL DEFAULT 0,
  is_featured boolean NOT NULL DEFAULT false,
  is_active boolean NOT NULL DEFAULT true,
  seo_title text,
  meta_description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.qualifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  seo_title text,
  meta_description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.employment_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.official_sources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organisation_id uuid REFERENCES public.organisations(id) ON DELETE SET NULL,
  recruitment_board_id uuid REFERENCES public.recruitment_boards(id) ON DELETE SET NULL,
  state_id uuid REFERENCES public.states(id) ON DELETE SET NULL,
  ut_id uuid REFERENCES public.union_territories(id) ON DELETE SET NULL,
  source_name text NOT NULL,
  official_website text NOT NULL,
  recruitment_page_url text NOT NULL,
  source_type text NOT NULL DEFAULT 'official_portal' CHECK (source_type IN ('official_portal', 'rss', 'api', 'gazette', 'other')),
  monitoring_method text NOT NULL DEFAULT 'manual' CHECK (monitoring_method IN ('manual', 'rss', 'official_api', 'public_feed', 'scheduled_check')),
  monitoring_frequency text DEFAULT 'daily',
  source_status text NOT NULL DEFAULT 'active' CHECK (source_status IN ('active', 'paused', 'restricted', 'deprecated')),
  last_checked_at timestamptz,
  last_successful_check_at timestamptz,
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- ============================================================================
-- 3. SHARED SEO, REDIRECTS, REVISIONS & FUTURE HOOKS
-- ============================================================================

CREATE TABLE public.seo_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  seo_title text,
  meta_description text,
  canonical_url text,
  og_title text,
  og_description text,
  og_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  breadcrumb_override jsonb,
  structured_data_override jsonb,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(entity_type, entity_id)
);

CREATE TABLE public.redirects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_path text NOT NULL UNIQUE,
  destination_path text NOT NULL,
  status_code integer NOT NULL DEFAULT 301 CHECK (status_code IN (301, 302, 307, 308)),
  reason text,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_redirects_active ON public.redirects(source_path) WHERE is_active = true;

CREATE TABLE public.content_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  revision_number integer NOT NULL DEFAULT 1,
  snapshot jsonb NOT NULL,
  change_note text,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_content_revisions_entity ON public.content_revisions(entity_type, entity_id, revision_number DESC);

CREATE TABLE public.content_relationships (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_type text NOT NULL,
  source_id uuid NOT NULL,
  target_type text NOT NULL,
  target_id uuid NOT NULL,
  relation_kind text NOT NULL DEFAULT 'related',
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(source_type, source_id, target_type, target_id, relation_kind)
);

-- Future Phase 4 isolated tables (inactive in MVP)
CREATE TABLE public.translations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL,
  entity_id uuid NOT NULL,
  language_code text NOT NULL CHECK (language_code IN ('ml', 'hi', 'ta', 'kn', 'te')),
  translated_title text NOT NULL,
  translated_slug text NOT NULL,
  translated_body_html text,
  translated_metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(entity_type, entity_id, language_code)
);

CREATE TABLE public.source_monitoring_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  official_source_id uuid NOT NULL REFERENCES public.official_sources(id) ON DELETE CASCADE,
  check_status text NOT NULL CHECK (check_status IN ('queued', 'checked', 'changed', 'error')),
  extracted_payload jsonb,
  verification_status text NOT NULL DEFAULT 'unverified' CHECK (verification_status IN ('unverified', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- Attach updated_at triggers for 0001 tables
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'admin_roles', 'admin_users', 'admin_permissions', 'media_assets',
    'website_settings', 'navigation_items', 'homepage_sections', 'cms_pages',
    'states', 'union_territories', 'organisations', 'recruitment_boards',
    'departments', 'job_categories', 'qualifications', 'employment_types',
    'official_sources', 'seo_metadata', 'redirects', 'translations'
  ]
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

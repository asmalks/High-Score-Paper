-- Migration 0003: Syllabus Hierarchy, PYQs, Study Materials, Current Affairs, Articles & FAQs

-- ============================================================================
-- 1. SYLLABUS MANAGEMENT SYSTEM (Versioned Hierarchy)
-- ============================================================================

CREATE TABLE public.syllabuses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  exam_stage_id uuid REFERENCES public.exam_stages(id) ON DELETE SET NULL,
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  version_label text NOT NULL DEFAULT 'Latest',
  is_current boolean NOT NULL DEFAULT true,
  overview_html text NOT NULL DEFAULT '',
  official_syllabus_reference text,
  official_pdf_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  official_pdf_url text,
  editorial_disclaimer text DEFAULT 'Simplified topic breakdown prepared by the editorial team based on the official examination syllabus.',
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  archived_at timestamptz,
  seo_title text,
  meta_description text,
  canonical_url text,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_syllabuses_exam ON public.syllabuses(exam_id, is_current) WHERE archived_at IS NULL;
CREATE INDEX idx_syllabuses_fts ON public.syllabuses USING GIN(search_vector);

CREATE TABLE public.syllabus_subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  syllabus_id uuid NOT NULL REFERENCES public.syllabuses(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  official_reference text,
  sort_order integer NOT NULL DEFAULT 0,
  publication_status text NOT NULL DEFAULT 'published' CHECK (publication_status IN ('draft', 'published', 'archived')),
  seo_title text,
  meta_description text,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(syllabus_id, slug)
);

CREATE INDEX idx_syllabus_subjects_fts ON public.syllabus_subjects USING GIN(search_vector);

CREATE TABLE public.syllabus_units (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES public.syllabus_subjects(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(subject_id, slug)
);

CREATE TABLE public.syllabus_topics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id uuid NOT NULL REFERENCES public.syllabus_subjects(id) ON DELETE CASCADE,
  unit_id uuid REFERENCES public.syllabus_units(id) ON DELETE SET NULL,
  title text NOT NULL,
  slug text NOT NULL,
  introduction_html text NOT NULL DEFAULT '',
  what_to_learn_html text NOT NULL DEFAULT '',
  detailed_concepts_html text NOT NULL DEFAULT '',
  important_formulas_facts_html text NOT NULL DEFAULT '',
  common_question_types_html text NOT NULL DEFAULT '',
  official_syllabus_reference text,
  difficulty_level text CHECK (difficulty_level IS NULL OR difficulty_level IN ('foundational', 'moderate', 'advanced')),
  historical_frequency_note text,
  sort_order integer NOT NULL DEFAULT 0,
  publication_status text NOT NULL DEFAULT 'published' CHECK (publication_status IN ('draft', 'under_review', 'published', 'archived')),
  published_at timestamptz,
  seo_title text,
  meta_description text,
  canonical_url text,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(subject_id, slug)
);

CREATE INDEX idx_syllabus_topics_fts ON public.syllabus_topics USING GIN(search_vector);

CREATE TABLE public.syllabus_subtopics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES public.syllabus_topics(id) ON DELETE CASCADE,
  title text NOT NULL,
  slug text NOT NULL,
  summary text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(topic_id, slug)
);

-- ============================================================================
-- 2. PREVIOUS-YEAR QUESTION PAPER LIBRARY (PYQs)
-- ============================================================================

CREATE TABLE public.question_papers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  exam_stage_id uuid REFERENCES public.exam_stages(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES public.syllabus_subjects(id) ON DELETE SET NULL,
  recruitment_board_id uuid REFERENCES public.recruitment_boards(id) ON DELETE SET NULL,
  exam_year integer NOT NULL CHECK (exam_year >= 1950 AND exam_year <= 2100),
  language_label text NOT NULL DEFAULT 'English',
  paper_type text NOT NULL DEFAULT 'Question Paper' CHECK (paper_type IN ('Question Paper', 'Answer Key', 'Solved Paper', 'Paper with Official Key')),
  description text,
  official_source_url text,
  copyright_permission_note text,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  archived_at timestamptz,
  seo_title text,
  meta_description text,
  canonical_url text,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_question_papers_exam_year ON public.question_papers(exam_id, exam_year DESC) WHERE publication_status = 'published' AND archived_at IS NULL;
CREATE INDEX idx_question_papers_fts ON public.question_papers USING GIN(search_vector);

CREATE TABLE public.question_paper_files (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_paper_id uuid NOT NULL REFERENCES public.question_papers(id) ON DELETE CASCADE,
  file_label text NOT NULL,
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  external_url text,
  is_download_allowed boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.question_paper_topics (
  question_paper_id uuid NOT NULL REFERENCES public.question_papers(id) ON DELETE CASCADE,
  topic_id uuid NOT NULL REFERENCES public.syllabus_topics(id) ON DELETE CASCADE,
  PRIMARY KEY (question_paper_id, topic_id)
);

-- ============================================================================
-- 3. STUDY MATERIALS, AUTHORS, ARTICLES, CURRENT AFFAIRS & FAQS
-- ============================================================================

CREATE TABLE public.authors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text NOT NULL UNIQUE,
  role_title text DEFAULT 'Editorial Team',
  bio text,
  avatar_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.study_materials (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  description text NOT NULL DEFAULT '',
  content_html text,
  resource_category text NOT NULL CHECK (
    resource_category IN (
      'Short notes', 'Detailed notes', 'Revision notes', 'Formula sheets',
      'Important facts', 'Topic-wise PDFs', 'Subject-wise PDFs', 'Exam-wise materials',
      'Important questions', 'Vocabulary', 'Static GK', 'Government schemes',
      'Current affairs PDFs', 'Previous-year resources'
    )
  ),
  exam_id uuid REFERENCES public.exams(id) ON DELETE SET NULL,
  subject_id uuid REFERENCES public.syllabus_subjects(id) ON DELETE SET NULL,
  topic_id uuid REFERENCES public.syllabus_topics(id) ON DELETE SET NULL,
  language_label text NOT NULL DEFAULT 'English',
  media_asset_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  external_file_url text,
  file_type text DEFAULT 'PDF',
  file_size_label text,
  source_attribution text,
  author_id uuid REFERENCES public.authors(id) ON DELETE SET NULL,
  access_type text NOT NULL DEFAULT 'free_public' CHECK (access_type IN ('free_public', 'external_official')),
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'under_review', 'scheduled', 'published', 'archived')),
  published_at timestamptz,
  archived_at timestamptz,
  seo_title text,
  meta_description text,
  canonical_url text,
  robots_directive text NOT NULL DEFAULT 'index,follow',
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  search_vector tsvector,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_study_materials_cat ON public.study_materials(resource_category, exam_id) WHERE publication_status = 'published' AND archived_at IS NULL;
CREATE INDEX idx_study_materials_fts ON public.study_materials USING GIN(search_vector);

CREATE TABLE public.syllabus_resources (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id uuid NOT NULL REFERENCES public.syllabus_topics(id) ON DELETE CASCADE,
  study_material_id uuid NOT NULL REFERENCES public.study_materials(id) ON DELETE CASCADE,
  sort_order integer NOT NULL DEFAULT 0,
  UNIQUE(topic_id, study_material_id)
);

CREATE TABLE public.article_categories (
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

CREATE TABLE public.article_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  excerpt text NOT NULL DEFAULT '',
  body_html text NOT NULL DEFAULT '',
  table_of_contents jsonb NOT NULL DEFAULT '[]'::jsonb,
  article_category_id uuid REFERENCES public.article_categories(id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.authors(id) ON DELETE SET NULL,
  featured_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  source_references jsonb NOT NULL DEFAULT '[]'::jsonb,
  reading_time_minutes integer,
  is_featured boolean NOT NULL DEFAULT false,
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

CREATE INDEX idx_articles_pub ON public.articles(publication_status, published_at DESC) WHERE archived_at IS NULL;
CREATE INDEX idx_articles_fts ON public.articles USING GIN(search_vector);

CREATE TABLE public.article_tag_map (
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  tag_id uuid NOT NULL REFERENCES public.article_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, tag_id)
);

CREATE TABLE public.article_exam_map (
  article_id uuid NOT NULL REFERENCES public.articles(id) ON DELETE CASCADE,
  exam_id uuid NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  PRIMARY KEY (article_id, exam_id)
);

CREATE TABLE public.current_affairs_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  slug text NOT NULL UNIQUE,
  description text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TABLE public.current_affairs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  affairs_date date NOT NULL,
  category_id uuid REFERENCES public.current_affairs_categories(id) ON DELETE SET NULL,
  author_id uuid REFERENCES public.authors(id) ON DELETE SET NULL,
  entry_type text NOT NULL DEFAULT 'daily' CHECK (entry_type IN ('daily', 'newspaper_analysis')),
  short_explanation text NOT NULL DEFAULT '',
  body_html text NOT NULL DEFAULT '',
  key_facts jsonb NOT NULL DEFAULT '[]'::jsonb,
  exam_relevance text,
  related_static_gk text,
  source_attribution text,
  source_url text,
  featured_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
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

CREATE INDEX idx_current_affairs_date ON public.current_affairs(affairs_date DESC, publication_status) WHERE archived_at IS NULL;
CREATE INDEX idx_current_affairs_fts ON public.current_affairs USING GIN(search_vector);

CREATE TABLE public.monthly_current_affairs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  year integer NOT NULL CHECK (year >= 2020 AND year <= 2100),
  month integer NOT NULL CHECK (month >= 1 AND month <= 12),
  month_slug text NOT NULL,
  title text NOT NULL,
  summary_html text NOT NULL DEFAULT '',
  important_events jsonb NOT NULL DEFAULT '[]'::jsonb,
  revision_pdf_media_id uuid REFERENCES public.media_assets(id) ON DELETE SET NULL,
  editorial_reviewed_by uuid REFERENCES public.authors(id) ON DELETE SET NULL,
  publication_status text NOT NULL DEFAULT 'draft' CHECK (publication_status IN ('draft', 'published', 'archived')),
  published_at timestamptz,
  seo_title text,
  meta_description text,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE(year, month)
);

CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL DEFAULT 'global' CHECK (entity_type IN ('global', 'notification', 'exam', 'syllabus_topic', 'article', 'course')),
  entity_id uuid,
  question text NOT NULL,
  answer_html text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_published boolean NOT NULL DEFAULT true,
  created_by uuid REFERENCES public.admin_users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_faqs_entity ON public.faqs(entity_type, entity_id, sort_order) WHERE is_published = true;

-- Attach updated_at triggers
DO $$
DECLARE
  tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'syllabuses', 'syllabus_subjects', 'syllabus_units', 'syllabus_topics', 'syllabus_subtopics',
    'question_papers', 'authors', 'study_materials', 'article_categories', 'articles',
    'current_affairs_categories', 'current_affairs', 'monthly_current_affairs', 'faqs'
  ]
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_updated_at BEFORE UPDATE ON public.%I FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();', tbl, tbl);
  END LOOP;
END $$;

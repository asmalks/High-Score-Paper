export interface NamedSlugItem {
  id: string;
  name: string;
  slug: string;
  is_featured?: boolean;
}

export interface PublicNotificationRow {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  advertisement_number?: string | null;
  post_name?: string | null;
  jurisdiction_level: string;
  lifecycle_status: string;
  total_vacancies?: number | null;
  vacancy_display_text?: string | null;
  qualification_summary?: string | null;
  salary_pay_scale?: string | null;
  job_location?: string | null;
  application_mode?: string | null;
  application_opening_date?: string | null;
  application_closing_date?: string | null;
  exam_date?: string | null;
  source_organisation_name?: string | null;
  official_application_url?: string | null;
  is_featured?: boolean;
  published_at?: string | null;
  updated_at?: string;
  organisations?: { id?: string; name?: string | null; short_name?: string | null; slug?: string } | null;
  recruitment_boards?: { id?: string; name?: string | null; short_name?: string | null; slug?: string } | null;
  states?: { id?: string; name?: string | null; slug?: string; code?: string } | null;
  union_territories?: { id?: string; name?: string | null; slug?: string; code?: string } | null;
  job_categories?: NamedSlugItem | null;
  employment_types?: NamedSlugItem | null;
}

export interface PublicExamRow {
  id: string;
  title: string;
  slug: string;
  short_name?: string | null;
  jurisdiction_level: string;
  exam_level?: string | null;
  qualification_summary?: string | null;
  age_criteria_summary?: string | null;
  is_popular?: boolean;
  published_at?: string | null;
  exam_categories?: NamedSlugItem | null;
  organisations?: { id?: string; name?: string | null; short_name?: string | null; slug?: string } | null;
  states?: NamedSlugItem | null;
}

export interface PublicArticleRow {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  reading_time_minutes?: number | null;
  is_featured?: boolean;
  published_at?: string | null;
  updated_at?: string;
  article_categories?: NamedSlugItem | null;
  authors?: { id?: string; name?: string | null; slug?: string; role_title?: string | null } | null;
}

export interface PublicCurrentAffairsRow {
  id: string;
  title: string;
  slug: string;
  affairs_date: string;
  entry_type: string;
  short_explanation: string;
  exam_relevance?: string | null;
  source_attribution?: string | null;
  current_affairs_categories?: NamedSlugItem | null;
}

export interface PublicStudyMaterialRow {
  id: string;
  title: string;
  slug: string;
  description: string;
  resource_category: string;
  file_type?: string | null;
  file_size_label?: string | null;
  language_label?: string | null;
  exams?: { title?: string; slug?: string } | null;
}

export interface PublicQuestionPaperRow {
  id: string;
  title: string;
  slug: string;
  exam_year: number;
  language_label: string;
  paper_type: string;
  description?: string | null;
  exams?: { id?: string; title?: string; slug?: string } | null;
  question_paper_files?: Array<{
    id: string;
    file_label: string;
    external_url?: string | null;
    is_download_allowed: boolean;
    media_assets?: { public_url?: string | null } | null;
  }>;
}

export interface PublicAdRow {
  id: string;
  ad_title: string;
  description?: string | null;
  destination_url: string;
  is_sponsored: boolean;
  sponsor_label?: string | null;
  device_visibility?: string;
  desktop_media?: { public_url?: string | null; alt_text?: string | null } | Array<{ public_url?: string | null; alt_text?: string | null }> | null;
}

export interface PublicFaqRow {
  id: string;
  question: string;
  answer_html: string;
}

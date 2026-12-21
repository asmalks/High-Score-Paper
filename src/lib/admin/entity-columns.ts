/**
 * Every column of each table the generic admin API (/api/admin/entities/[entity]) writes to.
 * Requests may only set the ones not in SERVER_MANAGED_COLUMNS (see pickWritable).
 * GENERATED from supabase/migrations by tests/db/entity-columns.test.ts. Do not edit by hand:
 * after a migration run  UPDATE_ENTITY_COLUMNS=1 npx vitest run tests/db/entity-columns.test.ts
 */

/** Set by the database or the server, never taken from a request. */
export const SERVER_MANAGED_COLUMNS = ["id","created_at","updated_at","created_by","updated_by","search_vector","published_at","archived_at","deleted_at"];

export const ENTITY_COLUMNS: Record<string, readonly string[]> = {
  advertisement_placements: ["id","slot_key","name","description","is_enabled","created_at","updated_at"],
  advertisements: ["id","placement_id","campaign_name","campaign_identifier","ad_title","description","desktop_media_id","mobile_media_id","destination_url","is_sponsored","sponsor_label","device_visibility","priority","start_date","end_date","is_active","created_by","created_at","updated_at"],
  article_categories: ["id","name","slug","description","sort_order","is_active","seo_title","meta_description","created_at","updated_at"],
  articles: ["id","title","slug","excerpt","body_html","table_of_contents","article_category_id","author_id","featured_media_id","source_references","reading_time_minutes","is_featured","publication_status","published_at","scheduled_for","archived_at","seo_title","meta_description","canonical_url","og_title","og_description","og_media_id","robots_directive","created_by","updated_by","search_vector","created_at","updated_at"],
  authors: ["id","name","slug","role_title","bio","avatar_media_id","is_active","created_at","updated_at"],
  calendar_events: ["id","title","event_type","event_date","end_date","date_precision","jurisdiction_level","state_id","ut_id","exam_id","job_category_id","notification_id","source_name","source_url","note","publication_status","published_at","archived_at","created_by","updated_by","created_at","updated_at"],
  cms_pages: ["id","slug","title","summary","body_html","publication_status","published_at","seo_title","meta_description","canonical_url","og_title","og_description","og_media_id","robots_directive","updated_by","created_at","updated_at"],
  community_channels: ["id","name","platform","url","audience","state_id","ut_id","job_category_id","description","posts_what","language","is_active","sort_order","created_by","updated_by","created_at","updated_at"],
  courses: ["id","title","slug","short_description","full_description_html","exam_id","delivery_mode","duration_label","language_label","cta_label","cta_url","thumbnail_media_id","is_featured","publication_status","sort_order","seo_title","meta_description","created_at","updated_at"],
  current_affairs: ["id","title","slug","affairs_date","category_id","author_id","entry_type","short_explanation","body_html","key_facts","exam_relevance","related_static_gk","source_attribution","source_url","featured_media_id","publication_status","published_at","scheduled_for","archived_at","seo_title","meta_description","canonical_url","og_title","og_description","og_media_id","robots_directive","created_by","updated_by","search_vector","created_at","updated_at"],
  current_affairs_categories: ["id","name","slug","description","sort_order","is_active","created_at","updated_at"],
  departments: ["id","organisation_id","name","slug","description","is_active","created_at","updated_at"],
  exam_categories: ["id","name","slug","description","sort_order","is_active","created_at","updated_at","short_description","who_it_suits","typical_qualification","typical_age","typical_stages","guide_html"],
  exam_eligibility: ["id","exam_id","qualification_id","criterion_title","official_wording","simplified_explanation","min_age","max_age","age_relaxation_note","nationality_requirement","sort_order","created_at","updated_at"],
  exam_patterns: ["id","exam_id","exam_stage_id","paper_name","subjects_summary","total_questions","total_marks","duration_minutes","negative_marking_note","exam_mode","sort_order","created_at","updated_at"],
  exam_stages: ["id","exam_id","name","slug","stage_order","description","created_at","updated_at"],
  exams: ["id","title","slug","short_name","exam_category_id","organisation_id","recruitment_board_id","jurisdiction_level","state_id","ut_id","exam_level","qualification_summary","age_criteria_summary","introduction_html","overview_html","selection_procedure_html","preparation_strategy_html","recommended_books_html","official_website","logo_media_id","is_popular","publication_status","published_at","scheduled_for","archived_at","seo_title","meta_description","canonical_url","og_title","og_description","og_media_id","robots_directive","created_by","updated_by","search_vector","created_at","updated_at","conducting_body_note","frequency_summary","attempts_summary","salary_summary","posts_summary","has_interview","interview_html","optional_subjects_html","cutoffs_html","mock_tests_url","last_verified_at","verified_source_url"],
  faqs: ["id","entity_type","entity_id","question","answer_html","sort_order","is_published","created_by","created_at","updated_at"],
  gk_notes: ["id","title","slug","scope","state_id","ut_id","subject","exam_id","summary","body_html","most_asked_html","quiz_text","pdf_url","source_note","sort_order","publication_status","published_at","archived_at","seo_title","meta_description","created_by","updated_by","created_at","updated_at"],
  homepage_sections: ["id","section_key","title","subtitle","cta_label","cta_href","config","sort_order","is_enabled","created_at","updated_at"],
  interview_experiences: ["id","slug","exam_id","exam_name","post_name","interview_year","board_name","duration_minutes","outcome","questions_text","experience_text","tips_text","display_name","contact","ip_hash","status","editor_note","published_at","reviewed_by","created_at","updated_at"],
  interview_guides: ["id","title","slug","guide_type","exam_id","exam_category_id","summary","body_html","sort_order","publication_status","published_at","archived_at","seo_title","meta_description","created_by","updated_by","created_at","updated_at"],
  job_categories: ["id","name","slug","jurisdiction_scope","description","icon_name","sort_order","is_featured","is_active","seo_title","meta_description","created_at","updated_at"],
  lead_campaigns: ["id","name","slug","heading","subheading","cta_label","enabled_fields","is_active","created_at","updated_at"],
  leads: ["id","campaign_id","name","mobile_number","email","target_exam_id","target_exam_text","qualification","state_name","preferred_language","preparation_stage","message","source_page","utm_source","utm_medium","utm_campaign","consent_given","consent_timestamp","follow_up_status","integration_status","internal_notes","ip_hash","created_at","updated_at"],
  monthly_current_affairs: ["id","year","month","month_slug","title","summary_html","important_events","revision_pdf_media_id","editorial_reviewed_by","publication_status","published_at","seo_title","meta_description","created_at","updated_at"],
  navigation_items: ["id","location","parent_id","label","href","description","is_external","sort_order","is_active","created_at","updated_at"],
  official_sources: ["id","organisation_id","recruitment_board_id","state_id","ut_id","source_name","official_website","recruitment_page_url","source_type","monitoring_method","monitoring_frequency","source_status","last_checked_at","last_successful_check_at","notes","created_at","updated_at","last_checked_by","last_checked_by_name"],
  organisations: ["id","name","short_name","slug","jurisdiction_level","state_id","ut_id","official_website","description","logo_media_id","is_active","search_vector","created_at","updated_at"],
  promotional_banners: ["id","title","subtitle","placement_context","course_id","primary_cta_label","primary_cta_url","secondary_cta_label","secondary_cta_url","banner_media_id","is_active","priority","starts_at","ends_at","created_at","updated_at"],
  qualifications: ["id","name","slug","description","sort_order","is_active","seo_title","meta_description","created_at","updated_at"],
  question_paper_files: ["id","question_paper_id","file_label","media_asset_id","external_url","is_download_allowed","sort_order","created_at"],
  question_papers: ["id","title","slug","exam_id","exam_stage_id","subject_id","recruitment_board_id","exam_year","language_label","paper_type","description","official_source_url","copyright_permission_note","publication_status","published_at","archived_at","seo_title","meta_description","canonical_url","robots_directive","created_by","updated_by","search_vector","created_at","updated_at"],
  recruitment_boards: ["id","organisation_id","name","short_name","slug","jurisdiction_level","state_id","ut_id","official_website","description","is_active","created_at","updated_at"],
  redirects: ["id","source_path","destination_path","status_code","reason","is_active","created_by","created_at","updated_at"],
  states: ["id","name","slug","code","psc_name","description","seo_title","meta_description","is_active","sort_order","created_at","updated_at"],
  study_materials: ["id","title","slug","description","content_html","resource_category","exam_id","subject_id","topic_id","language_label","media_asset_id","external_file_url","file_type","file_size_label","source_attribution","author_id","access_type","publication_status","published_at","archived_at","seo_title","meta_description","canonical_url","robots_directive","created_by","updated_by","search_vector","created_at","updated_at"],
  syllabus_subjects: ["id","syllabus_id","title","slug","description","official_reference","sort_order","publication_status","seo_title","meta_description","search_vector","created_at","updated_at"],
  syllabus_subtopics: ["id","topic_id","title","slug","summary","sort_order","created_at","updated_at"],
  syllabus_topics: ["id","subject_id","unit_id","title","slug","introduction_html","what_to_learn_html","detailed_concepts_html","important_formulas_facts_html","common_question_types_html","official_syllabus_reference","difficulty_level","historical_frequency_note","sort_order","publication_status","published_at","seo_title","meta_description","canonical_url","robots_directive","search_vector","created_at","updated_at"],
  syllabus_units: ["id","subject_id","title","slug","description","sort_order","created_at","updated_at"],
  syllabuses: ["id","exam_id","exam_stage_id","title","slug","version_label","is_current","overview_html","official_syllabus_reference","official_pdf_media_id","official_pdf_url","editorial_disclaimer","publication_status","published_at","archived_at","seo_title","meta_description","canonical_url","robots_directive","created_by","updated_by","search_vector","created_at","updated_at"],
  union_territories: ["id","name","slug","code","authority_name","description","seo_title","meta_description","is_active","sort_order","created_at","updated_at"],
  website_settings: ["id","setting_key","site_name","site_tagline","site_description","logo_media_id","favicon_media_id","default_og_media_id","contact_email","contact_phone","contact_address","social_links","default_language","timezone","primary_color","secondary_color","global_banner_enabled","global_banner_text","global_banner_url","default_seo_title_pattern","default_meta_description","default_robots_directive","sitemap_enabled","ga4_measurement_id","gsc_verification_code","email_alerts_enabled","lead_alert_emails","footer_config","updated_by","created_at","updated_at"],
};

export function hasColumn(table: string, column: string): boolean {
  return ENTITY_COLUMNS[table]?.includes(column) ?? false;
}

/** Keep only the columns a request may set for this table; everything else is dropped. */
export function pickWritable(table: string, payload: Record<string, unknown>): { values: Record<string, unknown>; dropped: string[] } {
  const allowed = ENTITY_COLUMNS[table] ?? [];
  const values: Record<string, unknown> = {};
  const dropped: string[] = [];
  for (const [key, value] of Object.entries(payload)) {
    if (allowed.includes(key) && !SERVER_MANAGED_COLUMNS.includes(key)) values[key] = value;
    else dropped.push(key);
  }
  return { values, dropped };
}

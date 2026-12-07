import { z } from "zod";

const optionalUrl = z
  .string()
  .trim()
  .refine((val) => !val || /^https?:\/\/.+/.test(val), "Must be a valid http(s) URL")
  .optional()
  .nullable();

const optionalDate = z
  .string()
  .trim()
  .refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), "Must be YYYY-MM-DD")
  .optional()
  .nullable();

export const publicationStatusSchema = z.enum([
  "draft",
  "under_review",
  "scheduled",
  "published",
  "archived",
]);

export const lifecycleStatusSchema = z.enum([
  "application_upcoming",
  "application_open",
  "application_closed",
  "exam_scheduled",
  "admit_card_released",
  "result_published",
  "cancelled",
]);

export const notificationSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(220),
  slug: z.string().trim().min(2).max(200),
  short_description: z.string().trim().max(600).default(""),
  full_description_html: z.string().default(""),
  advertisement_number: z.string().trim().max(120).optional().nullable(),
  post_name: z.string().trim().max(220).optional().nullable(),
  organisation_id: z.string().uuid().optional().nullable(),
  recruitment_board_id: z.string().uuid().optional().nullable(),
  department_id: z.string().uuid().optional().nullable(),
  jurisdiction_level: z.enum(["central", "state", "ut"]).default("central"),
  state_id: z.string().uuid().optional().nullable(),
  ut_id: z.string().uuid().optional().nullable(),
  job_category_id: z.string().uuid().optional().nullable(),
  employment_type_id: z.string().uuid().optional().nullable(),
  publication_status: publicationStatusSchema.default("draft"),
  lifecycle_status: lifecycleStatusSchema.default("application_upcoming"),
  lifecycle_override_reason: z.string().trim().max(300).optional().nullable(),
  total_vacancies: z.coerce.number().int().min(0).optional().nullable(),
  vacancy_display_text: z.string().trim().max(200).optional().nullable(),
  qualification_summary: z.string().trim().max(500).optional().nullable(),
  required_experience: z.string().trim().max(500).optional().nullable(),
  age_limit_summary: z.string().trim().max(300).optional().nullable(),
  age_relaxation_summary: z.string().trim().max(500).optional().nullable(),
  salary_pay_scale: z.string().trim().max(300).optional().nullable(),
  job_location: z.string().trim().max(200).optional().nullable(),
  application_mode: z
    .enum(["Online", "Offline", "Email", "Walk-in", "Mixed", "Refer to official notification"])
    .default("Online"),
  selection_process_html: z.string().default(""),
  exam_stages_summary: z.string().trim().max(500).optional().nullable(),
  how_to_apply_html: z.string().default(""),
  required_documents_html: z.string().default(""),
  notification_release_date: optionalDate,
  application_opening_date: optionalDate,
  application_closing_date: optionalDate,
  exam_date: optionalDate,
  official_source_id: z.string().uuid().optional().nullable(),
  source_organisation_name: z.string().trim().max(200).optional().nullable(),
  official_recruitment_url: optionalUrl,
  official_notification_pdf_url: optionalUrl,
  official_application_url: optionalUrl,
  official_corrigendum_url: optionalUrl,
  official_result_url: optionalUrl,
  source_publication_date: optionalDate,
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(120).optional().nullable(),
  meta_description: z.string().trim().max(200).optional().nullable(),
  canonical_url: optionalUrl,
  og_title: z.string().trim().max(120).optional().nullable(),
  og_description: z.string().trim().max(200).optional().nullable(),
  robots_directive: z.string().trim().default("index,follow"),
  qualification_ids: z.array(z.string().uuid()).default([]),
  linked_exam_id: z.string().uuid().optional().nullable(),
  update_reason: z.string().trim().max(400).optional().nullable(),
});

export const examSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(2).max(200),
  slug: z.string().trim().min(2).max(180),
  short_name: z.string().trim().max(60).optional().nullable(),
  exam_category_id: z.string().uuid().optional().nullable(),
  organisation_id: z.string().uuid().optional().nullable(),
  recruitment_board_id: z.string().uuid().optional().nullable(),
  jurisdiction_level: z.enum(["central", "state", "ut"]).default("central"),
  state_id: z.string().uuid().optional().nullable(),
  ut_id: z.string().uuid().optional().nullable(),
  exam_level: z.string().trim().max(80).default("graduate"),
  qualification_summary: z.string().trim().max(400).optional().nullable(),
  age_criteria_summary: z.string().trim().max(400).optional().nullable(),
  introduction_html: z.string().default(""),
  overview_html: z.string().default(""),
  selection_procedure_html: z.string().default(""),
  preparation_strategy_html: z.string().default(""),
  recommended_books_html: z.string().default(""),
  official_website: optionalUrl,
  is_popular: z.boolean().default(false),
  publication_status: publicationStatusSchema.default("draft"),
  seo_title: z.string().trim().max(120).optional().nullable(),
  meta_description: z.string().trim().max(200).optional().nullable(),
  canonical_url: optionalUrl,
  robots_directive: z.string().trim().default("index,follow"),
});

export const leadSubmissionSchema = z.object({
  campaign_id: z.string().uuid().optional().nullable(),
  name: z.string().trim().min(2, "Please enter your full name").max(120),
  mobile_number: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address")
    .optional()
    .or(z.literal("")),
  target_exam_id: z.string().uuid().optional().nullable(),
  target_exam_text: z.string().trim().min(2, "Please select or enter target exam").max(160),
  qualification: z.string().trim().max(120).optional().nullable(),
  state_name: z.string().trim().max(100).optional().nullable(),
  preferred_language: z.string().trim().max(60).optional().nullable(),
  preparation_stage: z.string().trim().max(100).optional().nullable(),
  message: z.string().trim().max(1000).optional().nullable(),
  source_page: z.string().trim().min(1).max(300),
  utm_source: z.string().trim().max(100).optional().nullable(),
  utm_medium: z.string().trim().max(100).optional().nullable(),
  utm_campaign: z.string().trim().max(100).optional().nullable(),
  consent_given: z.literal(true, {
    errorMap: () => ({ message: "Consent is required to submit your request." }),
  }),
  website_hp: z.string().max(0).optional(), // Honeypot field
  turnstile_token: z.string().optional(),
});

export const articleSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(220),
  slug: z.string().trim().min(2).max(200),
  excerpt: z.string().trim().max(500).default(""),
  body_html: z.string().default(""),
  article_category_id: z.string().uuid().optional().nullable(),
  author_id: z.string().uuid().optional().nullable(),
  publication_status: publicationStatusSchema.default("draft"),
  is_featured: z.boolean().default(false),
  seo_title: z.string().trim().max(120).optional().nullable(),
  meta_description: z.string().trim().max(200).optional().nullable(),
  canonical_url: optionalUrl,
  robots_directive: z.string().trim().default("index,follow"),
});

export const currentAffairsSchema = z.object({
  id: z.string().uuid().optional(),
  title: z.string().trim().min(3).max(220),
  slug: z.string().trim().min(2).max(200),
  affairs_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Valid date required"),
  category_id: z.string().uuid().optional().nullable(),
  author_id: z.string().uuid().optional().nullable(),
  entry_type: z.enum(["daily", "newspaper_analysis"]).default("daily"),
  short_explanation: z.string().trim().max(800).default(""),
  body_html: z.string().default(""),
  exam_relevance: z.string().trim().max(400).optional().nullable(),
  related_static_gk: z.string().trim().max(500).optional().nullable(),
  source_attribution: z.string().trim().max(250).optional().nullable(),
  source_url: optionalUrl,
  publication_status: publicationStatusSchema.default("draft"),
  seo_title: z.string().trim().max(120).optional().nullable(),
  meta_description: z.string().trim().max(200).optional().nullable(),
  robots_directive: z.string().trim().default("index,follow"),
});

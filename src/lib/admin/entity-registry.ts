import type { AdminPermissionKey } from "@/lib/auth/rbac";
import type { RevalidationScope } from "@/lib/cache/revalidate";

export interface EntityDefinition {
  table: string;
  label: string;
  requiredPermission?: AdminPermissionKey;
  superAdminOnly?: boolean;
  revalidationScope?: RevalidationScope;
  hasSlug?: boolean;
  slugPrefix?: string;
  orderBy?: string;
}

export const ENTITY_REGISTRY: Record<string, EntityDefinition> = {
  organisations: { table: "organisations", label: "Organisations", revalidationScope: "notifications", hasSlug: true, orderBy: "name" },
  recruitment_boards: { table: "recruitment_boards", label: "Recruitment Boards", revalidationScope: "notifications", hasSlug: true, orderBy: "name" },
  departments: { table: "departments", label: "Departments", revalidationScope: "notifications", hasSlug: true, orderBy: "name" },
  states: { table: "states", label: "States", revalidationScope: "notifications", orderBy: "sort_order" },
  union_territories: { table: "union_territories", label: "Union Territories", revalidationScope: "notifications", orderBy: "sort_order" },
  official_sources: { table: "official_sources", label: "Official Sources", revalidationScope: "notifications", orderBy: "source_name" },
  exam_categories: { table: "exam_categories", label: "Exam Categories", revalidationScope: "exams", hasSlug: true, orderBy: "sort_order" },
  exams: { table: "exams", label: "Exams", revalidationScope: "exams", hasSlug: true, slugPrefix: "/exams", orderBy: "created_at" },
  calendar_events: { table: "calendar_events", label: "Exam Calendar Dates", revalidationScope: "calendar", orderBy: "event_date" },
  exam_stages: { table: "exam_stages", label: "Exam Stages", revalidationScope: "exams", orderBy: "stage_order" },
  exam_eligibility: { table: "exam_eligibility", label: "Exam Eligibility", revalidationScope: "exams", orderBy: "sort_order" },
  exam_patterns: { table: "exam_patterns", label: "Exam Patterns", revalidationScope: "exams", orderBy: "sort_order" },
  syllabuses: { table: "syllabuses", label: "Syllabuses", revalidationScope: "syllabus", hasSlug: true, orderBy: "created_at" },
  syllabus_subjects: { table: "syllabus_subjects", label: "Syllabus Subjects", revalidationScope: "syllabus", orderBy: "sort_order" },
  syllabus_units: { table: "syllabus_units", label: "Syllabus Units", revalidationScope: "syllabus", orderBy: "sort_order" },
  syllabus_topics: { table: "syllabus_topics", label: "Syllabus Topics", revalidationScope: "syllabus", orderBy: "sort_order" },
  syllabus_subtopics: { table: "syllabus_subtopics", label: "Syllabus Subtopics", revalidationScope: "syllabus", orderBy: "sort_order" },
  question_papers: { table: "question_papers", label: "Previous Question Papers", revalidationScope: "pyqs", hasSlug: true, slugPrefix: "/previous-papers", orderBy: "exam_year" },
  question_paper_files: { table: "question_paper_files", label: "Question Paper Files", revalidationScope: "pyqs", orderBy: "sort_order" },
  study_materials: { table: "study_materials", label: "Study Materials", revalidationScope: "study_materials", hasSlug: true, slugPrefix: "/study-materials", orderBy: "created_at" },
  authors: { table: "authors", label: "Authors", revalidationScope: "articles", hasSlug: true, orderBy: "name" },
  article_categories: { table: "article_categories", label: "Article Categories", revalidationScope: "articles", hasSlug: true, orderBy: "sort_order" },
  articles: { table: "articles", label: "Articles & Guides", revalidationScope: "articles", hasSlug: true, slugPrefix: "/articles", orderBy: "created_at" },
  current_affairs_categories: { table: "current_affairs_categories", label: "Current Affairs Categories", revalidationScope: "current_affairs", hasSlug: true, orderBy: "sort_order" },
  current_affairs: { table: "current_affairs", label: "Current Affairs", revalidationScope: "current_affairs", hasSlug: true, slugPrefix: "/current-affairs", orderBy: "affairs_date" },
  monthly_current_affairs: { table: "monthly_current_affairs", label: "Monthly Current Affairs", revalidationScope: "current_affairs", orderBy: "year" },
  gk_notes: { table: "gk_notes", label: "GK Notes", revalidationScope: "gk", hasSlug: true, slugPrefix: "/gk/notes", orderBy: "created_at" },
  interview_guides: { table: "interview_guides", label: "Interview Guides", revalidationScope: "interview", hasSlug: true, slugPrefix: "/interview-corner/guides", orderBy: "sort_order" },
  interview_experiences: { table: "interview_experiences", label: "Interview Experiences", revalidationScope: "interview", orderBy: "created_at" },
  community_channels: { table: "community_channels", label: "Community Channels", revalidationScope: "community", orderBy: "sort_order" },
  faqs: { table: "faqs", label: "FAQs", revalidationScope: "pages", orderBy: "sort_order" },
  homepage_sections: { table: "homepage_sections", label: "Homepage Sections", requiredPermission: "can_manage_homepage", revalidationScope: "homepage", orderBy: "sort_order" },
  navigation_items: { table: "navigation_items", label: "Navigation Items", revalidationScope: "navigation", orderBy: "sort_order" },
  courses: { table: "courses", label: "Courses", revalidationScope: "courses", hasSlug: true, orderBy: "sort_order" },
  promotional_banners: { table: "promotional_banners", label: "Promotional Banners", revalidationScope: "homepage", orderBy: "priority" },
  advertisement_placements: { table: "advertisement_placements", label: "Ad Placements", requiredPermission: "can_manage_ads", revalidationScope: "ads", orderBy: "name" },
  advertisements: { table: "advertisements", label: "Advertisements", requiredPermission: "can_manage_ads", revalidationScope: "ads", orderBy: "priority" },
  lead_campaigns: { table: "lead_campaigns", label: "Lead Campaigns", orderBy: "name" },
  leads: { table: "leads", label: "Leads", requiredPermission: "can_manage_leads", orderBy: "created_at" },
  redirects: { table: "redirects", label: "Redirects", requiredPermission: "can_manage_seo", revalidationScope: "pages", orderBy: "created_at" },
  cms_pages: { table: "cms_pages", label: "CMS Static & Policy Pages", revalidationScope: "pages", orderBy: "slug" },
  website_settings: { table: "website_settings", label: "Website Settings", superAdminOnly: true, revalidationScope: "settings", orderBy: "setting_key" },
  job_categories: { table: "job_categories", label: "Job Categories", revalidationScope: "notifications", orderBy: "sort_order" },
  qualifications: { table: "qualifications", label: "Qualifications", revalidationScope: "notifications", orderBy: "sort_order" },
};

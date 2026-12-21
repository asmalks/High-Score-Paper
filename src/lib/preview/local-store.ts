import fs from "fs";
import os from "os";
import path from "path";
import crypto from "crypto";
import { INDIA_STATES, INDIA_UNION_TERRITORIES, DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";

const CACHE_FILE = process.env.VERCEL
  ? path.join(os.tmpdir(), ".preview-cache.json")
  : path.join(process.cwd(), ".preview-cache.json");

export interface PreviewDb {
  website_settings: Array<Record<string, unknown>>;
  navigation_items: Array<Record<string, unknown>>;
  homepage_sections: Array<Record<string, unknown>>;
  cms_pages: Array<Record<string, unknown>>;
  states: Array<Record<string, unknown>>;
  union_territories: Array<Record<string, unknown>>;
  organisations: Array<Record<string, unknown>>;
  recruitment_boards: Array<Record<string, unknown>>;
  departments: Array<Record<string, unknown>>;
  job_categories: Array<Record<string, unknown>>;
  qualifications: Array<Record<string, unknown>>;
  employment_types: Array<Record<string, unknown>>;
  official_sources: Array<Record<string, unknown>>;
  exam_categories: Array<Record<string, unknown>>;
  exams: Array<Record<string, unknown>>;
  exam_stages: Array<Record<string, unknown>>;
  exam_eligibility: Array<Record<string, unknown>>;
  exam_patterns: Array<Record<string, unknown>>;
  exam_notifications: Array<Record<string, unknown>>;
  notifications: Array<Record<string, unknown>>;
  notification_qualifications: Array<Record<string, unknown>>;
  notification_vacancies: Array<Record<string, unknown>>;
  notification_dates: Array<Record<string, unknown>>;
  notification_eligibility: Array<Record<string, unknown>>;
  notification_fees: Array<Record<string, unknown>>;
  notification_documents: Array<Record<string, unknown>>;
  notification_updates: Array<Record<string, unknown>>;
  syllabuses: Array<Record<string, unknown>>;
  syllabus_subjects: Array<Record<string, unknown>>;
  syllabus_units: Array<Record<string, unknown>>;
  syllabus_topics: Array<Record<string, unknown>>;
  syllabus_subtopics: Array<Record<string, unknown>>;
  question_papers: Array<Record<string, unknown>>;
  question_paper_files: Array<Record<string, unknown>>;
  authors: Array<Record<string, unknown>>;
  study_materials: Array<Record<string, unknown>>;
  article_categories: Array<Record<string, unknown>>;
  articles: Array<Record<string, unknown>>;
  current_affairs_categories: Array<Record<string, unknown>>;
  current_affairs: Array<Record<string, unknown>>;
  monthly_current_affairs: Array<Record<string, unknown>>;
  faqs: Array<Record<string, unknown>>;
  lead_campaigns: Array<Record<string, unknown>>;
  leads: Array<Record<string, unknown>>;
  courses: Array<Record<string, unknown>>;
  promotional_banners: Array<Record<string, unknown>>;
  advertisement_placements: Array<Record<string, unknown>>;
  advertisements: Array<Record<string, unknown>>;
  redirects: Array<Record<string, unknown>>;
  media_assets: Array<Record<string, unknown>>;
  audit_logs: Array<Record<string, unknown>>;
  correction_reports: Array<Record<string, unknown>>;
  calendar_events: Array<Record<string, unknown>>;
  gk_notes: Array<Record<string, unknown>>;
  interview_guides: Array<Record<string, unknown>>;
  interview_experiences: Array<Record<string, unknown>>;
  community_channels: Array<Record<string, unknown>>;
  content_intake: Array<Record<string, unknown>>;
}

function nowIso() {
  return new Date().toISOString();
}

function createInitialSeed(): PreviewDb {
  const ts = nowIso();
  const orgSscId = "11111111-1111-4111-8111-111111111101";
  const orgKpscId = "11111111-1111-4111-8111-111111111102";
  const boardSscId = "22222222-2222-4222-8222-222222222201";
  const boardKpscId = "22222222-2222-4222-8222-222222222202";
  const keralaStateId = "33333333-3333-4333-8333-333333333312";
  const catSscId = "44444444-4444-4444-8444-444444444402";
  const catStatePscId = "44444444-4444-4444-8444-444444444414";
  const qualGradId = "55555555-5555-4555-8555-555555555506";
  const empPermId = "66666666-6666-4666-8666-666666666601";

  const examSscCglId = "77777777-7777-4777-8777-777777777701";
  const examKeralaId = "77777777-7777-4777-8777-777777777702";
  const notif1Id = "88888888-8888-4888-8888-888888888801";
  const notif2Id = "88888888-8888-4888-8888-888888888802";
  const syllabus1Id = "99999999-9999-4999-8999-999999999901";
  const subject1Id = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaa01";
  const unit1Id = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbb01";
  const topic1Id = "cccccccc-cccc-4ccc-8ccc-cccccccccc01";
  const pyq1Id = "dddddddd-dddd-4ddd-8ddd-dddddddddd01";
  const mat1Id = "eeeeeeee-eeee-4eee-8eee-eeeeeeeeee01";
  const author1Id = "ffffffff-ffff-4fff-8fff-fffffffffff1";
  const artCat1Id = "12121212-1212-4121-8121-121212121201";
  const caCat1Id = "13131313-1313-4131-8131-131313131301";
  const adPlaceSidebarId = "14141414-1414-4141-8141-141414141402";

  return {
    website_settings: [
      {
        id: "00000000-0000-4000-8000-000000000001",
        setting_key: "global",
        site_name: "High Score Paper",
        site_tagline: "Government jobs, checked against the official PDF",
        site_description:
          "Verified government job notifications, examination profiles, syllabuses, previous-year question papers, and preparation resources across India.",
        contact_email: "editorial@highscorepaper.com",
        contact_phone: "+91 90000 00000",
        contact_address: "Preview Mode — Configure in Admin CMS Settings",
        primary_color: "#1E3A8A",
        secondary_color: "#059669",
        global_banner_enabled: true,
        global_banner_text: "Preview Mode Active (Sample Records) — Ready for Team Review",
        global_banner_url: "/admin/login",
        ga4_measurement_id: null,
        updated_at: ts,
      },
    ],
    navigation_items: [
      { id: "nav-1", location: "header", label: "Home", href: "/", is_external: false, sort_order: 1, is_active: true },
      { id: "nav-2", location: "header", label: "Government Jobs", href: "/government-jobs", is_external: false, sort_order: 2, is_active: true },
      { id: "nav-3", location: "header", label: "Exams", href: "/exams", is_external: false, sort_order: 3, is_active: true },
      { id: "nav-4", location: "header", label: "Previous Papers", href: "/previous-papers", is_external: false, sort_order: 4, is_active: true },
      { id: "nav-6", location: "header", label: "Current Affairs", href: "/current-affairs", is_external: false, sort_order: 6, is_active: true },
      { id: "nav-7", location: "header", label: "Articles & Guides", href: "/articles", is_external: false, sort_order: 7, is_active: true },
      { id: "nav-8", location: "header", label: "Courses", href: "/courses", is_external: false, sort_order: 8, is_active: true },
      { id: "nav-9", location: "header", label: "Free Guidance", href: "/contact", is_external: false, sort_order: 9, is_active: true },
      { id: "nav-10", location: "footer_primary", label: "About Us", href: "/about", is_external: false, sort_order: 1, is_active: true },
      { id: "nav-11", location: "footer_primary", label: "Contact Us", href: "/contact", is_external: false, sort_order: 2, is_active: true },
      { id: "nav-12", location: "footer_primary", label: "Courses & Coaching", href: "/courses", is_external: false, sort_order: 3, is_active: true },
      { id: "nav-13", location: "footer_primary", label: "Official Sources", href: "/official-sources", is_external: false, sort_order: 4, is_active: true },
      { id: "nav-14", location: "footer_legal", label: "Privacy Policy", href: "/privacy-policy", is_external: false, sort_order: 1, is_active: true },
      { id: "nav-15", location: "footer_legal", label: "Terms & Conditions", href: "/terms-and-conditions", is_external: false, sort_order: 2, is_active: true },
      { id: "nav-16", location: "footer_legal", label: "Disclaimer", href: "/disclaimer", is_external: false, sort_order: 3, is_active: true },
      { id: "nav-17", location: "footer_legal", label: "Editorial Policy", href: "/editorial-policy", is_external: false, sort_order: 4, is_active: true },
      { id: "nav-18", location: "footer_legal", label: "Correction Policy", href: "/correction-policy", is_external: false, sort_order: 5, is_active: true },
      { id: "nav-19", location: "footer_categories", label: "Central Govt Jobs", href: "/government-jobs/central", is_external: false, sort_order: 1, is_active: true },
      { id: "nav-20", location: "footer_categories", label: "State Govt Jobs", href: "/government-jobs/states", is_external: false, sort_order: 2, is_active: true },
      { id: "nav-21", location: "footer_categories", label: "UPSC", href: "/government-jobs/category/upsc", is_external: false, sort_order: 3, is_active: true },
      { id: "nav-22", location: "footer_categories", label: "SSC", href: "/government-jobs/category/ssc", is_external: false, sort_order: 4, is_active: true },
      { id: "nav-23", location: "footer_categories", label: "Railways", href: "/government-jobs/category/railways", is_external: false, sort_order: 5, is_active: true },
      { id: "nav-24", location: "footer_categories", label: "Banking", href: "/government-jobs/category/banking", is_external: false, sort_order: 6, is_active: true },
    ],
    homepage_sections: [
      { id: "hp-1", section_key: "hero", title: "Government job notifications, checked against the official PDF.", subtitle: "Last dates, vacancies, fees and eligibility for each recruitment, with the official links, the syllabus and previous papers on the same page.", cta_label: "See open jobs", cta_href: "/government-jobs", sort_order: 1, is_enabled: true },
      { id: "hp-2", section_key: "browse_category", title: "Browse by Category", subtitle: "Explore central and state recruitment authorities.", cta_label: "View All", cta_href: "/government-jobs", sort_order: 2, is_enabled: true },
      { id: "hp-3", section_key: "latest_notifications", title: "Latest Government Notifications", subtitle: "Sample preview records shown until live Supabase records are published.", cta_label: "View All", cta_href: "/notifications", sort_order: 3, is_enabled: true },
      { id: "hp-4", section_key: "browse_state", title: "Browse by State & Union Territory", subtitle: "Dedicated portals for all 28 Indian States and 8 Union Territories.", cta_label: "All States & UTs", cta_href: "/government-jobs/states", sort_order: 4, is_enabled: true },
      { id: "hp-5", section_key: "popular_exams", title: "Popular Examinations", subtitle: "Permanent examination profiles, patterns, and connected cycles.", cta_label: "Exam Directory", cta_href: "/exams", sort_order: 5, is_enabled: true },
      { id: "hp-6", section_key: "syllabus_resources", title: "Syllabus & Preparation Resources", subtitle: "Structured syllabuses, PYQs, and free revision notes.", cta_label: "Browse exams & syllabus", cta_href: "/exams", sort_order: 6, is_enabled: true },
      { id: "hp-7", section_key: "current_affairs", title: "Current Affairs", subtitle: "Daily exam-oriented updates.", cta_label: "View All", cta_href: "/current-affairs", sort_order: 7, is_enabled: true },
      { id: "hp-8", section_key: "latest_articles", title: "Latest Articles & Guides", subtitle: "Preparation strategies and study guides.", cta_label: "View All", cta_href: "/articles", sort_order: 8, is_enabled: true },
      { id: "hp-9", section_key: "course_promotion", title: "Preparing for your next government examination?", subtitle: "Get structured preparation and expert guidance from our learning team.", cta_label: "Explore Courses", cta_href: "/courses", sort_order: 9, is_enabled: true },
    ],
    cms_pages: [
      { id: "pg-about", slug: "about", title: "About Us", summary: "Independent educational portal for Indian government job aspirants.", body_html: "<p>We provide structured information on government examinations, syllabuses, previous-year question papers, and verified recruitment notices across India.</p>", publication_status: "published", robots_directive: "index,follow" },
      { id: "pg-privacy", slug: "privacy-policy", title: "Privacy Policy", summary: "Visitor privacy and enquiry consent policy.", body_html: "<p>Browsing is free without registration. Enquiry form details are stored securely only with explicit user consent.</p>", publication_status: "published", robots_directive: "index,follow" },
      { id: "pg-terms", slug: "terms-and-conditions", title: "Terms & Conditions", summary: "Platform terms of use.", body_html: "<p>Content is curated for educational guidance. Always verify official government websites before submitting applications.</p>", publication_status: "published", robots_directive: "index,follow" },
      { id: "pg-disc", slug: "disclaimer", title: "Disclaimer", summary: "Independent educational resource notice.", body_html: "<p>Not a government website. Always refer to the official recruitment authority link provided on each page.</p>", publication_status: "published", robots_directive: "index,follow" },
      { id: "pg-ed", slug: "editorial-policy", title: "Editorial Policy", summary: "Verification standards.", body_html: "<p>Unverified dates and vacancies are never invented; missing figures are marked as To be announced or Refer to official notification.</p>", publication_status: "published", robots_directive: "index,follow" },
      { id: "pg-corr", slug: "correction-policy", title: "Correction Policy", summary: "How updates and corrigendums are logged.", body_html: "<p>Every material change is logged in the public Notification Update History with previous and updated values.</p>", publication_status: "published", robots_directive: "index,follow" },
    ],
    states: INDIA_STATES.map((s, idx) => ({
      id: idx === 11 ? keralaStateId : `33333333-3333-4333-8333-3333333333${String(idx + 1).padStart(2, "0")}`,
      name: s.name,
      slug: s.slug,
      code: s.code,
      psc_name: s.authority,
      is_active: true,
      sort_order: idx + 1,
    })),
    union_territories: INDIA_UNION_TERRITORIES.map((u, idx) => ({
      id: `34343434-3434-4343-8343-3434343434${String(idx + 1).padStart(2, "0")}`,
      name: u.name,
      slug: u.slug,
      code: u.code,
      authority_name: u.authority,
      is_active: true,
      sort_order: idx + 1,
    })),
    organisations: [
      { id: orgSscId, name: "Staff Selection Commission", short_name: "SSC", slug: "ssc", jurisdiction_level: "central", official_website: "https://ssc.gov.in", is_active: true },
      { id: orgKpscId, name: "Kerala Public Service Commission", short_name: "Kerala PSC", slug: "kerala-psc", jurisdiction_level: "state", state_id: keralaStateId, official_website: "https://www.keralapsc.gov.in", is_active: true },
    ],
    recruitment_boards: [
      { id: boardSscId, organisation_id: orgSscId, name: "Staff Selection Commission (SSC)", short_name: "SSC", slug: "ssc", jurisdiction_level: "central", official_website: "https://ssc.gov.in", is_active: true },
      { id: boardKpscId, organisation_id: orgKpscId, name: "Kerala Public Service Commission", short_name: "Kerala PSC", slug: "kerala-psc", jurisdiction_level: "state", state_id: keralaStateId, official_website: "https://www.keralapsc.gov.in", is_active: true },
    ],
    departments: [],
    job_categories: [
      { id: "44444444-4444-4444-8444-444444444401", name: "UPSC", slug: "upsc", jurisdiction_scope: "central", sort_order: 1, is_featured: true, is_active: true },
      { id: catSscId, name: "SSC", slug: "ssc", jurisdiction_scope: "central", sort_order: 2, is_featured: true, is_active: true },
      { id: "44444444-4444-4444-8444-444444444403", name: "Railway Recruitment Boards", slug: "railways", jurisdiction_scope: "central", sort_order: 3, is_featured: true, is_active: true },
      { id: "44444444-4444-4444-8444-444444444404", name: "Banking", slug: "banking", jurisdiction_scope: "central", sort_order: 4, is_featured: true, is_active: true },
      { id: "44444444-4444-4444-8444-444444444405", name: "Defence", slug: "defence", jurisdiction_scope: "central", sort_order: 5, is_featured: true, is_active: true },
      { id: "44444444-4444-4444-8444-444444444409", name: "Teaching and Education", slug: "teaching", jurisdiction_scope: "both", sort_order: 6, is_featured: true, is_active: true },
      { id: catStatePscId, name: "State PSC", slug: "state-psc", jurisdiction_scope: "state", sort_order: 7, is_featured: true, is_active: true },
    ],
    qualifications: DEFAULT_QUALIFICATIONS.map((q, idx) => ({
      id: idx === 5 ? qualGradId : `55555555-5555-4555-8555-5555555555${String(idx + 1).padStart(2, "0")}`,
      name: q.name,
      slug: q.slug,
      sort_order: idx + 1,
      is_active: true,
    })),
    employment_types: [
      { id: empPermId, name: "Permanent / Regular", slug: "permanent", is_active: true },
    ],
    official_sources: [
      { id: "src-1", organisation_id: orgSscId, recruitment_board_id: boardSscId, source_name: "Staff Selection Commission Official Portal", official_website: "https://ssc.gov.in", recruitment_page_url: "https://ssc.gov.in/for-candidates/notice-board", source_type: "official_portal", monitoring_method: "manual", source_status: "active", notes: "Official central portal for CGL, CHSL, MTS, GD." },
      { id: "src-2", organisation_id: orgKpscId, recruitment_board_id: boardKpscId, state_id: keralaStateId, source_name: "Kerala PSC Thulasi & Notifications Portal", official_website: "https://www.keralapsc.gov.in", recruitment_page_url: "https://www.keralapsc.gov.in/notifications", source_type: "official_portal", monitoring_method: "manual", source_status: "active", notes: "Official State PSC portal for Kerala." },
    ],
    exam_categories: [
      { id: "ec-ssc", name: "SSC", slug: "ssc", sort_order: 1, is_active: true },
      { id: "ec-spsc", name: "State PSC", slug: "state-psc", sort_order: 2, is_active: true },
      { id: "ec-upsc", name: "UPSC", slug: "upsc", sort_order: 3, is_active: true },
      { id: "ec-bank", name: "Banking", slug: "banking", sort_order: 4, is_active: true },
    ],
    exams: [
      {
        id: examSscCglId,
        title: "[Sample Preview] SSC Combined Graduate Level (CGL)",
        slug: "ssc-cgl",
        short_name: "SSC CGL",
        exam_category_id: "ec-ssc",
        organisation_id: orgSscId,
        recruitment_board_id: boardSscId,
        jurisdiction_level: "central",
        exam_level: "graduate",
        qualification_summary: "Bachelor's Degree from a recognised University",
        age_criteria_summary: "18–32 years (varies by post; category relaxations as per official notice)",
        introduction_html: "<p><strong>Sample Preview Profile:</strong> SSC CGL is a national-level examination conducted by the Staff Selection Commission for Group B and Group C posts across Central Government ministries and departments.</p>",
        overview_html: "<p>Use the Admin CMS to maintain verified official details for each examination cycle.</p>",
        selection_procedure_html: "<p>Selection comprises Tier-I (Computer Based Examination) and Tier-II (Paper I / II / III as applicable).</p>",
        preparation_strategy_html: "<p>Build strong fundamentals in Quantitative Aptitude, Reasoning, English Comprehension, and General Awareness using official PYQs.</p>",
        official_website: "https://ssc.gov.in",
        is_popular: true,
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
      {
        id: examKeralaId,
        title: "[Sample Preview] Kerala PSC Degree Level Common Preliminary & Mains",
        slug: "kerala-psc-degree-level",
        short_name: "Kerala PSC Degree Level",
        exam_category_id: "ec-spsc",
        organisation_id: orgKpscId,
        recruitment_board_id: boardKpscId,
        jurisdiction_level: "state",
        state_id: keralaStateId,
        exam_level: "graduate",
        qualification_summary: "Graduation in any discipline (or post-specific criteria)",
        age_criteria_summary: "18–36 years (with statutory relaxation for SC/ST/OBC)",
        introduction_html: "<p><strong>Sample Preview Profile:</strong> Kerala PSC conducts two-stage Degree Level examinations for Secretarial Assistant, Sub-Inspector, University Assistant, and allied state posts.</p>",
        overview_html: "<p>Official notifications are published in Malayalam and English on the Kerala PSC portal.</p>",
        official_website: "https://www.keralapsc.gov.in",
        is_popular: true,
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
    ],
    exam_stages: [
      { id: "st-1", exam_id: examSscCglId, name: "Tier I (CBT)", slug: "tier-1", stage_order: 1, description: "Objective screening computer-based test." },
      { id: "st-2", exam_id: examSscCglId, name: "Tier II (CBT)", slug: "tier-2", stage_order: 2, description: "Final merit determining papers and DEST." },
    ],
    exam_eligibility: [
      { id: "ee-1", exam_id: examSscCglId, criterion_title: "Educational Qualification", official_wording: "Bachelor's Degree from a recognised University or equivalent.", simplified_explanation: "Any graduate (final-year candidates eligible subject to cut-off date in the official notification).", sort_order: 1 },
    ],
    exam_patterns: [
      { id: "ep-1", exam_id: examSscCglId, paper_name: "Tier I Examination", subjects_summary: "Reasoning, General Awareness, Quantitative Aptitude, English Comprehension", total_questions: 100, total_marks: 200, duration_minutes: 60, negative_marking_note: "0.50 marks negative per wrong answer", exam_mode: "Online CBT", sort_order: 1 },
    ],
    exam_notifications: [
      { exam_id: examSscCglId, notification_id: notif1Id, cycle_year: 2026, is_primary: true },
      { exam_id: examKeralaId, notification_id: notif2Id, cycle_year: 2026, is_primary: true },
    ],
    notifications: [
      {
        id: notif1Id,
        title: "[Sample Preview] SSC CGL Examination Overview & Portal Guide",
        slug: "ssc-cgl-sample-preview",
        short_description: "Sample preview notification demonstrating the structured notification layout. Replace with verified official recruitment notices in the Admin CMS.",
        full_description_html: "<p><strong>Development Preview Notice:</strong> This sample entry demonstrates the quick information table, dates table, eligibility breakdown, official links, and update history template. No live vacancy or deadline figures are fabricated.</p>",
        advertisement_number: "SAMPLE-PREVIEW-01",
        post_name: "Group B & Group C Central Posts",
        organisation_id: orgSscId,
        recruitment_board_id: boardSscId,
        jurisdiction_level: "central",
        job_category_id: catSscId,
        employment_type_id: empPermId,
        publication_status: "published",
        lifecycle_status: "application_upcoming",
        vacancy_display_text: "Refer to official notification",
        qualification_summary: "Graduate (Bachelor's Degree)",
        age_limit_summary: "Refer to official notification",
        salary_pay_scale: "As per 7th CPC (Refer official notice)",
        job_location: "All India",
        application_mode: "Online",
        selection_process_html: "<p>Tier I Computer Based Examination followed by Tier II Examination.</p>",
        how_to_apply_html: "<ol><li>Visit the official SSC portal linked below.</li><li>Complete One-Time Registration (OTR).</li><li>Review instructions in the official PDF before submission.</li></ol>",
        official_recruitment_url: "https://ssc.gov.in",
        official_notification_pdf_url: "https://ssc.gov.in",
        official_application_url: "https://ssc.gov.in",
        source_organisation_name: "Staff Selection Commission",
        is_featured: true,
        published_at: ts,
        last_verified_at: null,
        updated_at: ts,
      },
      {
        id: notif2Id,
        title: "[Sample Preview] Kerala PSC Degree Level Portal Reference",
        slug: "kerala-psc-degree-sample-preview",
        short_description: "Sample preview state notification demonstrating state-level filtering and Malayalam/English document support.",
        full_description_html: "<p><strong>Development Preview Notice:</strong> Demonstrates State Government job listings under Kerala and linked Kerala PSC examination profile.</p>",
        advertisement_number: "SAMPLE-KL-01",
        post_name: "Degree Level State Posts",
        organisation_id: orgKpscId,
        recruitment_board_id: boardKpscId,
        jurisdiction_level: "state",
        state_id: keralaStateId,
        job_category_id: catStatePscId,
        employment_type_id: empPermId,
        publication_status: "published",
        lifecycle_status: "application_upcoming",
        vacancy_display_text: "Refer to official notification",
        qualification_summary: "Graduate",
        job_location: "Kerala",
        application_mode: "Online",
        official_recruitment_url: "https://www.keralapsc.gov.in",
        official_application_url: "https://thulasi.psc.kerala.gov.in",
        source_organisation_name: "Kerala Public Service Commission",
        is_featured: true,
        published_at: ts,
        last_verified_at: null,
        updated_at: ts,
      },
    ],
    notification_qualifications: [
      { notification_id: notif1Id, qualification_id: qualGradId },
      { notification_id: notif2Id, qualification_id: qualGradId },
    ],
    notification_vacancies: [
      { id: "nv-1", notification_id: notif1Id, post_name: "Sample Post Row", category_name: "All Categories", vacancy_count: null, vacancy_note: "Refer to official notification", pay_level: "Level 4–7", sort_order: 1 },
    ],
    notification_dates: [
      { id: "nd-1", notification_id: notif1Id, event_type: "application_opening", event_label: "Application Opening Date", exact_date: null, date_precision: "tba", display_text: "To be announced (Sample Preview)", sort_order: 1 },
      { id: "nd-2", notification_id: notif1Id, event_type: "application_closing", event_label: "Application Closing Date", exact_date: null, date_precision: "tba", display_text: "To be announced (Sample Preview)", sort_order: 2 },
    ],
    notification_eligibility: [
      { id: "ne-1", notification_id: notif1Id, post_name: "Graduate Posts", educational_qualification: "Bachelor's Degree from a recognised University", official_wording: "Candidates must possess Bachelor's Degree on or before the cut-off date.", simplified_explanation: "Any recognised graduation degree is valid for most posts.", sort_order: 1 },
    ],
    notification_fees: [
      { id: "nf-1", notification_id: notif1Id, applicant_category: "General / OBC / EWS", fee_display_text: "Refer to official notification", exemption_note: "Women / SC / ST / PwBD exemptions apply as per official rules", sort_order: 1 },
    ],
    notification_documents: [
      { id: "ndoc-1", notification_id: notif2Id, document_type: "official_pdf", title: "Kerala PSC Official Portal Notice (Malayalam / English)", language_label: "Malayalam & English", external_url: "https://www.keralapsc.gov.in", is_downloadable: true, sort_order: 1 },
    ],
    notification_updates: [
      { id: "nu-1", notification_id: notif1Id, update_title: "Initial Preview Entry Created", field_changed: "status", previous_value: "Draft", new_value: "Published (Sample Preview)", reason: "Created for initial local UI testing prior to Supabase live data entry.", is_public_correction: true, created_at: ts },
    ],
    syllabuses: [
      {
        id: syllabus1Id,
        exam_id: examSscCglId,
        title: "SSC CGL Tier I & Tier II Syllabus (Sample Preview)",
        slug: "ssc-cgl-syllabus",
        version_label: "Preview Edition",
        is_current: true,
        overview_html: "<p>Structured subject-wise and topic-wise breakdown aligned with the official SSC CGL scheme.</p>",
        official_syllabus_reference: "SSC Official Examination Notice Syllabus Section",
        official_pdf_url: "https://ssc.gov.in",
        editorial_disclaimer: "Simplified syllabus breakdown prepared by the editorial team. Always cross-check with the official SSC PDF.",
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
    ],
    syllabus_subjects: [
      { id: subject1Id, syllabus_id: syllabus1Id, title: "Quantitative Aptitude", slug: "quantitative-aptitude", description: "Arithmetic, Algebra, Geometry, Trigonometry, Mensuration & Data Interpretation.", official_reference: "Tier I & Tier II Module-I", sort_order: 1, publication_status: "published" },
    ],
    syllabus_units: [
      { id: unit1Id, subject_id: subject1Id, title: "Arithmetic Foundations", slug: "arithmetic-foundations", description: "Core percentage, ratio, and number system topics.", sort_order: 1 },
    ],
    syllabus_topics: [
      {
        id: topic1Id,
        subject_id: subject1Id,
        unit_id: unit1Id,
        title: "Percentage",
        slug: "percentage",
        introduction_html: "<p>Percentage forms the basis for Profit &amp; Loss, Simple/Compound Interest, and Data Interpretation questions.</p>",
        what_to_learn_html: "<ul><li>Fraction-to-percentage conversions</li><li>Successive percentage change</li><li>Price-consumption inverse relationships</li></ul>",
        detailed_concepts_html: "<p>Expressing ratios out of 100 simplifies multi-step arithmetic comparisons across Tier I and Tier II.</p>",
        important_formulas_facts_html: "<p>Net % change for successive x% and y%: <code>x + y + (xy)/100</code>.</p>",
        common_question_types_html: "<p>Population growth, election vote-share problems, and expenditure balancing.</p>",
        official_syllabus_reference: "Computation of whole numbers, decimals, fractions and percentages",
        difficulty_level: "foundational",
        historical_frequency_note: "High weightage across Tier I & II",
        sort_order: 1,
        publication_status: "published",
        published_at: ts,
      },
    ],
    syllabus_subtopics: [
      { id: "sub-1", topic_id: topic1Id, title: "Fraction Equivalents", slug: "fraction-equivalents", summary: "Standard 1/2 through 1/20 conversion table.", sort_order: 1 },
      { id: "sub-2", topic_id: topic1Id, title: "Successive Percentage Change", slug: "successive-change", summary: "Two-step and multi-step increase/decrease.", sort_order: 2 },
    ],
    question_papers: [
      {
        id: pyq1Id,
        title: "[Sample Preview] SSC CGL Previous Paper Reference",
        slug: "ssc-cgl-pyq-preview",
        exam_id: examSscCglId,
        exam_year: 2025,
        language_label: "English / Hindi",
        paper_type: "Question Paper",
        description: "Sample PYQ archive entry. Upload verified official PDFs in Admin CMS -> Previous Papers.",
        official_source_url: "https://ssc.gov.in",
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
    ],
    question_paper_files: [
      { id: "qpf-1", question_paper_id: pyq1Id, file_label: "Official Portal Reference", external_url: "https://ssc.gov.in", is_download_allowed: true, sort_order: 1 },
    ],
    authors: [
      { id: author1Id, name: "Editorial Academic Team", slug: "editorial-academic-team", role_title: "Senior Exam Research Desk", bio: "Curates verified government exam guides and syllabuses.", is_active: true },
    ],
    study_materials: [
      {
        id: mat1Id,
        title: "[Sample Preview] Quantitative Aptitude Formula Reference",
        slug: "quantitative-aptitude-formulas-preview",
        description: "Concise revision sheet covering percentages, ratio, time & work, and geometry identities.",
        content_html: "<h2>Core Arithmetic Formulas</h2><p>Sample online readable revision notes. Attach downloadable PDFs from the Media Library in Admin CMS.</p>",
        resource_category: "Formula sheets",
        exam_id: examSscCglId,
        subject_id: subject1Id,
        topic_id: topic1Id,
        language_label: "English",
        file_type: "Web Note / PDF",
        source_attribution: "Editorial Team",
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
    ],
    article_categories: [
      { id: artCat1Id, name: "Preparation Strategies", slug: "preparation-strategies", sort_order: 1, is_active: true },
      { id: "12121212-1212-4121-8121-121212121202", name: "Subject-wise Guides", slug: "subject-wise-guides", sort_order: 2, is_active: true },
    ],
    articles: [
      {
        id: "art-1",
        title: "[Sample Preview] How to Plan Your SSC CGL Preparation Effectively",
        slug: "ssc-cgl-preparation-strategy",
        excerpt: "A structured approach to balancing Tier I speed with Tier II conceptual depth.",
        body_html: "<h2>Understand the Exam Pattern</h2><p>Start by reviewing the official Tier I and Tier II weightage before creating your daily timetable.</p><h2>Prioritise High-Yield Syllabus Topics</h2><p>Master foundational arithmetic, grammar rules, and static GK alongside regular previous-year paper practice.</p><h3>Weekly Revision Strategy</h3><p>Reserve one day every week solely for reviewing weak topics and error logs.</p>",
        article_category_id: artCat1Id,
        author_id: author1Id,
        reading_time_minutes: 5,
        is_featured: true,
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
    ],
    current_affairs_categories: [
      { id: caCat1Id, name: "National Affairs", slug: "national-affairs", sort_order: 1, is_active: true },
      { id: "13131313-1313-4131-8131-131313131302", name: "Government Schemes", slug: "government-schemes", sort_order: 2, is_active: true },
    ],
    current_affairs: [
      {
        id: "ca-1",
        title: "[Sample Preview] Daily Exam Briefing Format & Source Attribution",
        slug: "sample-daily-current-affairs-briefing",
        affairs_date: ts.slice(0, 10),
        category_id: caCat1Id,
        author_id: author1Id,
        entry_type: "daily",
        short_explanation: "Demonstrates exam-relevant daily current affairs summary, key facts, static GK link, and official source attribution.",
        body_html: "<h2>Key Exam Highlights</h2><ul><li>Original concise summary tailored for UPSC, SSC, and State PSC.</li><li>Linked static GK concepts for holistic revision.</li></ul>",
        exam_relevance: "UPSC Prelims/Mains, State PSC, SSC General Awareness",
        related_static_gk: "Constitutional bodies, Union Ministries, and PIB press releases.",
        source_attribution: "Press Information Bureau (PIB) Reference",
        source_url: "https://pib.gov.in",
        publication_status: "published",
        published_at: ts,
        updated_at: ts,
      },
    ],
    monthly_current_affairs: [
      {
        id: "mca-1",
        year: 2026,
        month: 12,
        month_slug: "december-2026",
        title: "December 2026 Current Affairs Archive",
        summary_html: "<p>Monthly compilation of daily current affairs briefings for December 2026.</p>",
        publication_status: "published",
        published_at: ts,
      },
    ],
    faqs: [
      {
        id: "faq-1",
        entity_type: "notification",
        entity_id: notif1Id,
        question: "Is this an official government application website?",
        answer_html: "<p>No. This platform is an independent educational information resource. Official applications must always be submitted on the official authority website linked on each page.</p>",
        sort_order: 1,
        is_published: true,
      },
    ],
    lead_campaigns: [
      {
        id: "lc-1",
        name: "Free Mentor Consultation",
        slug: "free-mentor-consultation",
        heading: "Talk to an Exam Mentor",
        subheading: "Get structured preparation guidance and coaching batch details.",
        cta_label: "Request Free Guidance",
        is_active: true,
      },
    ],
    leads: [],
    courses: [
      {
        id: "crs-1",
        title: "[Sample Preview] Foundation Batch for Graduate Level Govt Exams",
        slug: "graduate-foundation-batch",
        short_description: "Live + recorded structured preparation covering Quantitative Aptitude, Reasoning, English, and General Studies.",
        full_description_html: "<p>Designed for SSC CGL, State PSC Degree Level, and Banking aspirants seeking systematic syllabus coverage.</p>",
        exam_id: examSscCglId,
        delivery_mode: "Online Live + Recorded",
        duration_label: "6 Months",
        cta_label: "Enquire Now",
        is_featured: true,
        publication_status: "published",
        sort_order: 1,
      },
    ],
    promotional_banners: [
      {
        id: "pb-1",
        title: "Preparing for your next government examination?",
        subtitle: "Get structured preparation and expert guidance from our learning team.",
        placement_context: "global",
        primary_cta_label: "Explore Courses",
        primary_cta_url: "/courses",
        secondary_cta_label: "Talk to a Mentor",
        secondary_cta_url: "/contact",
        is_active: true,
        priority: 10,
      },
    ],
    advertisement_placements: [
      { id: adPlaceSidebarId, slot_key: "sidebar_ad", name: "Sidebar Advertisement", is_enabled: true },
      { id: "14141414-1414-4141-8141-141414141401", slot_key: "homepage_banner", name: "Homepage Banner", is_enabled: true },
      { id: "14141414-1414-4141-8141-141414141404", slot_key: "listing_page_ad", name: "Listing Page Advertisement", is_enabled: true },
      { id: "14141414-1414-4141-8141-141414141405", slot_key: "article_ad", name: "Article Advertisement", is_enabled: true },
    ],
    advertisements: [
      {
        id: "ad-1",
        placement_id: adPlaceSidebarId,
        campaign_name: "Sample Preview Mentorship Banner",
        ad_title: "Free 1-on-1 Exam Study Plan Session",
        description: "Sample clearly-labelled sponsored slot managed from Admin CMS -> Advertisements.",
        destination_url: "https://highscorepaper.com/courses",
        is_sponsored: true,
        sponsor_label: "Sponsored",
        device_visibility: "all",
        priority: 10,
        is_active: true,
      },
    ],
    redirects: [],
    media_assets: [],
    audit_logs: [],
    correction_reports: [],
    calendar_events: [],
    gk_notes: [],
    interview_guides: [],
    interview_experiences: [],
    community_channels: [],
    content_intake: [],
  };
}

let memoryDb: PreviewDb | null = null;

export function getPreviewDb(): PreviewDb {
  if (memoryDb) return memoryDb;
  try {
    if (fs.existsSync(CACHE_FILE)) {
      const raw = fs.readFileSync(CACHE_FILE, "utf-8");
      // Tables added after the cache file was written are filled in from a fresh seed.
      memoryDb = { ...createInitialSeed(), ...(JSON.parse(raw) as Partial<PreviewDb>) } as PreviewDb;
      return memoryDb;
    }
  } catch {
    // Fallback to fresh seed
  }
  memoryDb = createInitialSeed();
  persistPreviewDb();
  return memoryDb;
}

export function persistPreviewDb() {
  if (!memoryDb) return;
  try {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(memoryDb, null, 2), "utf-8");
  } catch {
    // Safe ignore in read-only environments
  }
}

export function newPreviewUuid(): string {
  return crypto.randomUUID();
}

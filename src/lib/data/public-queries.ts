import { unstable_cache } from "next/cache";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { INDIA_STATES, INDIA_UNION_TERRITORIES, DEFAULT_QUALIFICATIONS } from "@/lib/constants/india-geography";
import { getPreviewDb } from "@/lib/preview/local-store";
import { todayInIndia, addDaysIso } from "@/lib/notifications/status";
import {
  queryPreviewNotifications,
  queryPreviewNotificationBySlug,
  queryPreviewExamBySlug,
  queryPreviewGlobalSearch,
} from "@/lib/preview/preview-queries";
import type {
  NamedSlugItem,
  PublicNotificationRow,
  PublicExamRow,
  PublicArticleRow,
  PublicCurrentAffairsRow,
  PublicStudyMaterialRow,
  PublicQuestionPaperRow,
  PublicAdRow,
} from "@/lib/types/public";

function one<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

export interface SiteSettings {
  site_name: string;
  site_tagline: string;
  site_description: string;
  contact_email: string | null;
  contact_phone: string | null;
  contact_address: string | null;
  social_links: Record<string, string>;
  primary_color: string;
  secondary_color: string;
  global_banner_enabled: boolean;
  global_banner_text: string | null;
  global_banner_url: string | null;
  ga4_measurement_id: string | null;
}

/** Stock copy from the first build; replaced on read so it never reaches a page or a title. */
const LEGACY_COPY = new Set([
  "Your Government Exam Journey Starts Here.",
  "Discover the latest government job notifications, explore complete exam syllabuses and prepare with reliable study resources across India.",
]);
function freshCopy(value: unknown, fallback: string): string {
  const v = value === null || value === undefined ? "" : String(value);
  return !v || LEGACY_COPY.has(v) ? fallback : v;
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  site_name: "High Score Paper",
  site_tagline: "Government jobs, checked against the official PDF",
  site_description:
    "Central and state government job notifications with last dates, vacancies, fees and eligibility, each linked to the official notification PDF. Syllabus and previous papers for each exam.",
  contact_email: "support@highscorepaper.com",
  contact_phone: null,
  contact_address: null,
  social_links: {},
  primary_color: "#1E3A8A",
  secondary_color: "#059669",
  global_banner_enabled: false,
  global_banner_text: null,
  global_banner_url: null,
  ga4_measurement_id: null,
};

export interface NavItem {
  id: string;
  location: string;
  label: string;
  href: string;
  is_external: boolean;
  sort_order: number;
}

const DEFAULT_NAV_ITEMS: NavItem[] = [
  { id: "1", location: "header", label: "Home", href: "/", is_external: false, sort_order: 1 },
  { id: "2", location: "header", label: "Government Jobs", href: "/government-jobs", is_external: false, sort_order: 2 },
  { id: "3", location: "header", label: "Exams", href: "/exams", is_external: false, sort_order: 3 },
  { id: "4", location: "header", label: "Previous Papers", href: "/previous-papers", is_external: false, sort_order: 4 },
  { id: "6", location: "header", label: "Current Affairs", href: "/current-affairs", is_external: false, sort_order: 6 },
  { id: "7", location: "header", label: "Articles & Guides", href: "/articles", is_external: false, sort_order: 7 },
  { id: "8", location: "header", label: "Courses", href: "/courses", is_external: false, sort_order: 8 },
  { id: "9", location: "header", label: "Free Guidance", href: "/contact", is_external: false, sort_order: 9 },
  { id: "10", location: "footer_primary", label: "About Us", href: "/about", is_external: false, sort_order: 1 },
  { id: "11", location: "footer_primary", label: "Contact Us", href: "/contact", is_external: false, sort_order: 2 },
  { id: "12", location: "footer_primary", label: "Courses & Coaching", href: "/courses", is_external: false, sort_order: 3 },
  { id: "13", location: "footer_primary", label: "Official Sources", href: "/official-sources", is_external: false, sort_order: 4 },
  { id: "14", location: "footer_legal", label: "Privacy Policy", href: "/privacy-policy", is_external: false, sort_order: 1 },
  { id: "15", location: "footer_legal", label: "Terms & Conditions", href: "/terms-and-conditions", is_external: false, sort_order: 2 },
  { id: "16", location: "footer_legal", label: "Disclaimer", href: "/disclaimer", is_external: false, sort_order: 3 },
  { id: "17", location: "footer_legal", label: "Editorial Policy", href: "/editorial-policy", is_external: false, sort_order: 4 },
  { id: "18", location: "footer_legal", label: "Correction Policy", href: "/correction-policy", is_external: false, sort_order: 5 },
  { id: "19", location: "footer_categories", label: "Central Govt Jobs", href: "/government-jobs/central", is_external: false, sort_order: 1 },
  { id: "20", location: "footer_categories", label: "State Govt Jobs", href: "/government-jobs/states", is_external: false, sort_order: 2 },
  { id: "21", location: "footer_categories", label: "UPSC", href: "/government-jobs/category/upsc", is_external: false, sort_order: 3 },
  { id: "22", location: "footer_categories", label: "SSC", href: "/government-jobs/category/ssc", is_external: false, sort_order: 4 },
  { id: "23", location: "footer_categories", label: "Railways", href: "/government-jobs/category/railways", is_external: false, sort_order: 5 },
  { id: "24", location: "footer_categories", label: "Banking", href: "/government-jobs/category/banking", is_external: false, sort_order: 6 },
];

export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) {
      const p = getPreviewDb().website_settings[0] as Record<string, unknown> | undefined;
      if (!p) return DEFAULT_SITE_SETTINGS;
      return {
        ...DEFAULT_SITE_SETTINGS,
        site_name: String(p.site_name ?? DEFAULT_SITE_SETTINGS.site_name),
        site_tagline: freshCopy(p.site_tagline, DEFAULT_SITE_SETTINGS.site_tagline),
        site_description: freshCopy(p.site_description, DEFAULT_SITE_SETTINGS.site_description),
        contact_email: (p.contact_email as string | null) ?? null,
        contact_phone: (p.contact_phone as string | null) ?? null,
        contact_address: (p.contact_address as string | null) ?? null,
        global_banner_enabled: Boolean(p.global_banner_enabled),
        global_banner_text: (p.global_banner_text as string | null) ?? null,
        global_banner_url: (p.global_banner_url as string | null) ?? null,
      };
    }

    const { data } = await supabase
      .from("website_settings")
      .select("*")
      .eq("setting_key", "global")
      .maybeSingle();

    if (!data) return DEFAULT_SITE_SETTINGS;
    return {
      site_name: data.site_name ?? DEFAULT_SITE_SETTINGS.site_name,
      site_tagline: freshCopy(data.site_tagline, DEFAULT_SITE_SETTINGS.site_tagline),
      site_description: freshCopy(data.site_description, DEFAULT_SITE_SETTINGS.site_description),
      contact_email: data.contact_email ?? null,
      contact_phone: data.contact_phone ?? null,
      contact_address: data.contact_address ?? null,
      social_links: (data.social_links as Record<string, string>) ?? {},
      primary_color: data.primary_color ?? "#1E3A8A",
      secondary_color: data.secondary_color ?? "#059669",
      global_banner_enabled: Boolean(data.global_banner_enabled),
      global_banner_text: data.global_banner_text ?? null,
      global_banner_url: data.global_banner_url ?? null,
      ga4_measurement_id: data.ga4_measurement_id ?? null,
    };
  },
  ["site-settings"],
  { tags: ["settings"], revalidate: 300 }
);

export const getNavigationItems = unstable_cache(
  async (): Promise<NavItem[]> => {
    const supabase = createSupabasePublicClient();
    if (!supabase) {
      const items = getPreviewDb().navigation_items.filter((i) => i.is_active !== false);
      return items.length > 0 ? (items as unknown as NavItem[]) : DEFAULT_NAV_ITEMS;
    }

    const { data } = await supabase
      .from("navigation_items")
      .select("id, location, label, href, is_external, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    return data && data.length > 0 ? (data as NavItem[]) : DEFAULT_NAV_ITEMS;
  },
  ["navigation-items"],
  { tags: ["navigation"], revalidate: 300 }
);

export const getHomepageSections = unstable_cache(
  async () => {
    const supabase = createSupabasePublicClient();
    if (!supabase) {
      return getPreviewDb().homepage_sections
        .filter((s) => s.is_enabled !== false)
        .sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
    }

    const { data } = await supabase
      .from("homepage_sections")
      .select("*")
      .eq("is_enabled", true)
      .order("sort_order", { ascending: true });

    return data ?? [];
  },
  ["homepage-sections"],
  { tags: ["homepage"], revalidate: 300 }
);

export interface NotificationFilterParams {
  jurisdiction?: "central" | "state" | "ut";
  stateSlug?: string;
  utSlug?: string;
  categorySlug?: string;
  qualificationSlug?: string;
  boardSlug?: string;
  lifecycleStatus?: string;
  q?: string;
  /** Only notifications whose application closes within this many days (open applications only). */
  closingWithinDays?: number;
  sort?: "closing" | "newest" | "updated";
  page?: number;
  pageSize?: number;
}

export const LIVE_FILTERABLE_STATUSES = ["application_open", "application_upcoming", "application_closed"] as const;
const MANUAL_STATUS_LIST = "(admit_card_released,result_published,cancelled)";

export async function getPublishedNotifications(filters: NotificationFilterParams = {}) {
  const supabase = createSupabasePublicClient();
  const page = Math.max(1, filters.page ?? 1);
  const pageSize = Math.min(30, Math.max(1, filters.pageSize ?? 12));
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  if (!supabase) {
    return queryPreviewNotifications(filters);
  }

  let query = supabase
    .from("notifications")
    .select(
      `
      id, title, slug, short_description, advertisement_number, post_name,
      jurisdiction_level, lifecycle_status, total_vacancies, vacancy_display_text,
      qualification_summary, salary_pay_scale, job_location, application_mode,
      application_opening_date, application_closing_date, exam_date,
      source_organisation_name, official_application_url, is_featured, published_at, updated_at, last_verified_at,
      organisations(id, name, short_name, slug),
      recruitment_boards(id, name, short_name, slug),
      states(id, name, slug, code),
      union_territories(id, name, slug, code),
      job_categories(id, name, slug),
      employment_types(id, name, slug)
      `,
      { count: "exact" }
    )
    .eq("publication_status", "published")
    .is("archived_at", null);

  if (filters.jurisdiction) {
    query = query.eq("jurisdiction_level", filters.jurisdiction);
  }
  const today = todayInIndia();

  // Open / upcoming / closed are derived from dates at read time so the filter never
  // relies on a lifecycle_status that went stale after the deadline passed.
  if (filters.lifecycleStatus === "application_open" || filters.closingWithinDays) {
    query = query
      .not("lifecycle_status", "in", MANUAL_STATUS_LIST)
      .gte("application_closing_date", today)
      .or(`application_opening_date.is.null,application_opening_date.lte.${today}`);
    if (filters.closingWithinDays) {
      query = query.lte("application_closing_date", addDaysIso(today, filters.closingWithinDays));
    }
  } else if (filters.lifecycleStatus === "application_upcoming") {
    query = query.not("lifecycle_status", "in", MANUAL_STATUS_LIST).gt("application_opening_date", today);
  } else if (filters.lifecycleStatus === "application_closed") {
    // "Closed" means the application window is over, including recruitments whose exam is still ahead.
    query = query.not("lifecycle_status", "in", MANUAL_STATUS_LIST).lt("application_closing_date", today);
  } else if (filters.lifecycleStatus) {
    query = query.eq("lifecycle_status", filters.lifecycleStatus);
  }
  if (filters.q && filters.q.trim()) {
    // Strip characters that have meaning in PostgREST filter syntax.
    const term = filters.q.trim().replace(/[%,()*]/g, " ").slice(0, 80);
    query = query.or(`title.ilike.%${term}%,post_name.ilike.%${term}%,source_organisation_name.ilike.%${term}%`);
  }

  if (filters.stateSlug) {
    const { data: st } = await supabase.from("states").select("id").eq("slug", filters.stateSlug).maybeSingle();
    if (!st) return { items: [], total: 0, page, pageSize };
    query = query.eq("state_id", st.id);
  }

  if (filters.utSlug) {
    const { data: ut } = await supabase.from("union_territories").select("id").eq("slug", filters.utSlug).maybeSingle();
    if (!ut) return { items: [], total: 0, page, pageSize };
    query = query.eq("ut_id", ut.id);
  }

  if (filters.categorySlug) {
    const { data: cat } = await supabase.from("job_categories").select("id").eq("slug", filters.categorySlug).maybeSingle();
    if (!cat) return { items: [], total: 0, page, pageSize };
    query = query.eq("job_category_id", cat.id);
  }

  if (filters.boardSlug) {
    const { data: board } = await supabase.from("recruitment_boards").select("id").eq("slug", filters.boardSlug).maybeSingle();
    if (!board) return { items: [], total: 0, page, pageSize };
    query = query.eq("recruitment_board_id", board.id);
  }

  if (filters.qualificationSlug) {
    const { data: qual } = await supabase.from("qualifications").select("id").eq("slug", filters.qualificationSlug).maybeSingle();
    if (!qual) return { items: [], total: 0, page, pageSize };
    const { data: links } = await supabase
      .from("notification_qualifications")
      .select("notification_id")
      .eq("qualification_id", qual.id);
    const ids = (links ?? []).map((l) => l.notification_id);
    if (ids.length === 0) return { items: [], total: 0, page, pageSize };
    query = query.in("id", ids);
  }

  const ordered =
    filters.sort === "closing"
      ? query.order("application_closing_date", { ascending: true, nullsFirst: false })
      : filters.sort === "updated"
      ? query.order("updated_at", { ascending: false, nullsFirst: false })
      : query.order("is_featured", { ascending: false }).order("published_at", { ascending: false, nullsFirst: false });

  const { data, count } = await ordered.range(from, to);

  return {
    items: (data ?? []) as unknown as PublicNotificationRow[],
    total: count ?? 0,
    page,
    pageSize,
  };
}

/** Tabs shown above every listing, in display order. "all" has no status filter. */
export const STATUS_TABS = [
  "all",
  "application_open",
  "application_upcoming",
  "application_closed",
  "cancelled",
  "admit_card_released",
  "result_published",
] as const;
export type StatusTab = (typeof STATUS_TABS)[number];

/**
 * How many notifications each status tab would show with the other filters kept.
 * The closing-window filter is dropped because it only applies to open applications.
 */
export async function getNotificationStatusCounts(
  filters: NotificationFilterParams
): Promise<Record<StatusTab, number>> {
  const base: NotificationFilterParams = {
    ...filters,
    lifecycleStatus: undefined,
    closingWithinDays: undefined,
    page: 1,
    pageSize: 1,
  };
  const totals = await Promise.all(
    STATUS_TABS.map((tab) =>
      getPublishedNotifications({ ...base, lifecycleStatus: tab === "all" ? undefined : tab }).then((r) => r.total)
    )
  );
  return Object.fromEntries(STATUS_TABS.map((tab, i) => [tab, totals[i]])) as Record<StatusTab, number>;
}

export async function getNotificationBySlug(slug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) return queryPreviewNotificationBySlug(slug);

  const { data: notification } = await supabase
    .from("notifications")
    .select(
      `
      *,
      organisations(id, name, short_name, slug, official_website),
      recruitment_boards(id, name, short_name, slug, official_website),
      departments(id, name, slug),
      states(id, name, slug, code, psc_name),
      union_territories(id, name, slug, code, authority_name),
      job_categories(id, name, slug),
      employment_types(id, name, slug)
      `
    )
    .eq("slug", slug)
    .eq("publication_status", "published")
    // Archived notifications stay readable (with a "closed" notice); only lists drop them.
    .maybeSingle();

  if (!notification) return null;

  const [
    { data: vacancies },
    { data: dates },
    { data: eligibility },
    { data: fees },
    { data: documents },
    { data: updates },
    { data: linkedExams },
    { data: faqs },
  ] = await Promise.all([
    supabase.from("notification_vacancies").select("*").eq("notification_id", notification.id).order("sort_order"),
    supabase.from("notification_dates").select("*").eq("notification_id", notification.id).order("sort_order"),
    supabase.from("notification_eligibility").select("*").eq("notification_id", notification.id).order("sort_order"),
    supabase.from("notification_fees").select("*").eq("notification_id", notification.id).order("sort_order"),
    supabase
      .from("notification_documents")
      .select("*, media_assets(public_url, file_name)")
      .eq("notification_id", notification.id)
      .order("sort_order"),
    supabase
      .from("notification_updates")
      .select("*")
      .eq("notification_id", notification.id)
      .eq("is_public_correction", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("exam_notifications")
      .select("cycle_year, exams(id, title, slug, short_name)")
      .eq("notification_id", notification.id),
    supabase
      .from("faqs")
      .select("*")
      .eq("entity_type", "notification")
      .eq("entity_id", notification.id)
      .eq("is_published", true)
      .order("sort_order"),
  ]);

  return {
    notification,
    vacancies: vacancies ?? [],
    dates: dates ?? [],
    eligibility: eligibility ?? [],
    fees: fees ?? [],
    documents: documents ?? [],
    updates: updates ?? [],
    linkedExams: (linkedExams ?? []).map((le) => ({
      cycle_year: le.cycle_year,
      exams: one(le.exams),
    })),
    faqs: faqs ?? [],
  };
}

export async function getAllStatesAndUts() {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      states: INDIA_STATES.map((s, idx) => ({ id: String(idx + 1), name: s.name, slug: s.slug, code: s.code, psc_name: s.authority })),
      uts: INDIA_UNION_TERRITORIES.map((u, idx) => ({ id: String(idx + 1), name: u.name, slug: u.slug, code: u.code, authority_name: u.authority })),
    };
  }

  const [{ data: states }, { data: uts }] = await Promise.all([
    supabase.from("states").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("union_territories").select("*").eq("is_active", true).order("sort_order"),
  ]);

  return {
    states: states && states.length > 0 ? states : INDIA_STATES.map((s, idx) => ({ id: String(idx + 1), name: s.name, slug: s.slug, code: s.code, psc_name: s.authority })),
    uts: uts && uts.length > 0 ? uts : INDIA_UNION_TERRITORIES.map((u, idx) => ({ id: String(idx + 1), name: u.name, slug: u.slug, code: u.code, authority_name: u.authority })),
  };
}

export async function getJobTaxonomies(): Promise<{
  categories: NamedSlugItem[];
  qualifications: NamedSlugItem[];
  boards: NamedSlugItem[];
}> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    return {
      categories: db.job_categories as unknown as NamedSlugItem[],
      qualifications: db.qualifications as unknown as NamedSlugItem[],
      boards: db.recruitment_boards as unknown as NamedSlugItem[],
    };
  }

  const [{ data: categories }, { data: qualifications }, { data: boards }] = await Promise.all([
    supabase.from("job_categories").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("qualifications").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("recruitment_boards").select("id, name, short_name, slug, jurisdiction_level").eq("is_active", true).order("name"),
  ]);

  return {
    categories: (categories ?? []) as unknown as NamedSlugItem[],
    qualifications: (qualifications && qualifications.length > 0
      ? qualifications
      : DEFAULT_QUALIFICATIONS.map((q, i) => ({ id: String(i + 1), ...q }))) as unknown as NamedSlugItem[],
    boards: (boards ?? []) as unknown as NamedSlugItem[],
  };
}

export async function getPublishedExams(filters: { categorySlug?: string; level?: string; q?: string } = {}): Promise<PublicExamRow[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    let list = db.exams.filter((e) => e.publication_status === "published" && !e.archived_at);
    if (filters.level) list = list.filter((e) => e.jurisdiction_level === filters.level);
    if (filters.q) list = list.filter((e) => String(e.title).toLowerCase().includes(filters.q!.toLowerCase()));
    if (filters.categorySlug) {
      const cat = db.exam_categories.find((c) => c.slug === filters.categorySlug);
      list = cat ? list.filter((e) => e.exam_category_id === cat.id) : [];
    }
    return list.map((ex) => ({
      ...ex,
      exam_categories: db.exam_categories.find((c) => c.id === ex.exam_category_id) ?? null,
      organisations: db.organisations.find((o) => o.id === ex.organisation_id) ?? null,
      states: db.states.find((s) => s.id === ex.state_id) ?? null,
    })) as unknown as PublicExamRow[];
  }

  let query = supabase
    .from("exams")
    .select(
      `
      id, title, slug, short_name, jurisdiction_level, exam_level,
      qualification_summary, age_criteria_summary, is_popular, published_at,
      exam_categories(id, name, slug),
      organisations(id, name, short_name, slug),
      states(id, name, slug)
      `
    )
    .eq("publication_status", "published")
    .is("archived_at", null);

  if (filters.level) query = query.eq("jurisdiction_level", filters.level);
  if (filters.q) query = query.ilike("title", `%${filters.q}%`);
  if (filters.categorySlug) {
    const { data: cat } = await supabase.from("exam_categories").select("id").eq("slug", filters.categorySlug).maybeSingle();
    if (!cat) return [];
    query = query.eq("exam_category_id", cat.id);
  }

  const { data } = await query.order("is_popular", { ascending: false }).order("title");
  return (data ?? []).map((ex) => ({
    ...ex,
    exam_categories: one(ex.exam_categories),
    organisations: one(ex.organisations),
    states: one(ex.states),
  })) as unknown as PublicExamRow[];
}

export async function getExamBySlug(slug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) return queryPreviewExamBySlug(slug);

  const { data: exam } = await supabase
    .from("exams")
    .select(
      `
      *,
      exam_categories(id, name, slug),
      organisations(id, name, short_name, slug, official_website),
      recruitment_boards(id, name, short_name, slug),
      states(id, name, slug)
      `
    )
    .eq("slug", slug)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .maybeSingle();

  if (!exam) return null;

  const [
    { data: stages },
    { data: eligibility },
    { data: patterns },
    { data: syllabuses },
    { data: pyqs },
    { data: materials },
    { data: linkedNotifications },
    { data: faqs },
  ] = await Promise.all([
    supabase.from("exam_stages").select("*").eq("exam_id", exam.id).order("stage_order"),
    supabase.from("exam_eligibility").select("*").eq("exam_id", exam.id).order("sort_order"),
    supabase.from("exam_patterns").select("*, exam_stages(name)").eq("exam_id", exam.id).order("sort_order"),
    supabase
      .from("syllabuses")
      .select("*, syllabus_subjects(id, title, slug, description, sort_order)")
      .eq("exam_id", exam.id)
      .eq("publication_status", "published")
      .is("archived_at", null)
      .order("is_current", { ascending: false }),
    supabase
      .from("question_papers")
      .select("id, title, slug, exam_year, language_label, paper_type")
      .eq("exam_id", exam.id)
      .eq("publication_status", "published")
      .is("archived_at", null)
      .order("exam_year", { ascending: false })
      .limit(10),
    supabase
      .from("study_materials")
      .select("id, title, slug, resource_category, file_type")
      .eq("exam_id", exam.id)
      .eq("publication_status", "published")
      .is("archived_at", null)
      .limit(10),
    supabase
      .from("exam_notifications")
      .select("cycle_year, notifications(id, title, slug, lifecycle_status, application_closing_date, publication_status)")
      .eq("exam_id", exam.id),
    supabase
      .from("faqs")
      .select("*")
      .eq("entity_type", "exam")
      .eq("entity_id", exam.id)
      .eq("is_published", true)
      .order("sort_order"),
  ]);

  return {
    exam,
    stages: stages ?? [],
    eligibility: eligibility ?? [],
    patterns: patterns ?? [],
    syllabuses: syllabuses ?? [],
    pyqs: pyqs ?? [],
    materials: materials ?? [],
    linkedNotifications: (linkedNotifications ?? [])
      .map((ln) => ({
        cycle_year: ln.cycle_year,
        notifications: one(ln.notifications),
      }))
      .filter((ln) => ln.notifications && ln.notifications.publication_status === "published"),
    faqs: faqs ?? [],
  };
}

export async function getPublishedArticles(categorySlug?: string, limit = 12): Promise<PublicArticleRow[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    let list = db.articles.filter((a) => a.publication_status === "published" && !a.archived_at);
    if (categorySlug) {
      const cat = db.article_categories.find((c) => c.slug === categorySlug);
      list = cat ? list.filter((a) => a.article_category_id === cat.id) : [];
    }
    return list.slice(0, limit).map((art) => ({
      ...art,
      article_categories: db.article_categories.find((c) => c.id === art.article_category_id) ?? null,
      authors: db.authors.find((au) => au.id === art.author_id) ?? null,
    })) as unknown as PublicArticleRow[];
  }

  let query = supabase
    .from("articles")
    .select(
      "id, title, slug, excerpt, reading_time_minutes, is_featured, published_at, updated_at, article_categories(id, name, slug), authors(id, name, slug, role_title)"
    )
    .eq("publication_status", "published")
    .is("archived_at", null);

  if (categorySlug) {
    const { data: cat } = await supabase.from("article_categories").select("id").eq("slug", categorySlug).maybeSingle();
    if (!cat) return [];
    query = query.eq("article_category_id", cat.id);
  }

  const { data } = await query.order("published_at", { ascending: false, nullsFirst: false }).limit(limit);
  return (data ?? []).map((art) => ({
    ...art,
    article_categories: one(art.article_categories),
    authors: one(art.authors),
  })) as unknown as PublicArticleRow[];
}

export async function getPublishedCurrentAffairs(options: { year?: number; month?: number; limit?: number } = {}): Promise<PublicCurrentAffairsRow[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    let list = db.current_affairs.filter((c) => c.publication_status === "published" && !c.archived_at);
    if (options.year && options.month) {
      const prefix = `${options.year}-${String(options.month).padStart(2, "0")}`;
      list = list.filter((c) => String(c.affairs_date ?? "").startsWith(prefix));
    }
    return list.slice(0, options.limit ?? 20).map((ca) => ({
      ...ca,
      current_affairs_categories: db.current_affairs_categories.find((c) => c.id === ca.category_id) ?? null,
    })) as unknown as PublicCurrentAffairsRow[];
  }

  let query = supabase
    .from("current_affairs")
    .select(
      "id, title, slug, affairs_date, entry_type, short_explanation, exam_relevance, source_attribution, current_affairs_categories(id, name, slug)"
    )
    .eq("publication_status", "published")
    .is("archived_at", null);

  if (options.year && options.month) {
    const start = `${options.year}-${String(options.month).padStart(2, "0")}-01`;
    const endDate = new Date(options.year, options.month, 0).getDate();
    const end = `${options.year}-${String(options.month).padStart(2, "0")}-${String(endDate).padStart(2, "0")}`;
    query = query.gte("affairs_date", start).lte("affairs_date", end);
  }

  const { data } = await query
    .order("affairs_date", { ascending: false })
    .limit(options.limit ?? 20);
  return (data ?? []).map((ca) => ({
    ...ca,
    current_affairs_categories: one(ca.current_affairs_categories),
  })) as unknown as PublicCurrentAffairsRow[];
}

export async function getPublishedStudyMaterials(limit = 20): Promise<PublicStudyMaterialRow[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    return db.study_materials
      .filter((m) => m.publication_status === "published" && !m.archived_at)
      .slice(0, limit)
      .map((m) => ({
        ...m,
        exams: db.exams.find((e) => e.id === m.exam_id) ?? null,
      })) as unknown as PublicStudyMaterialRow[];
  }

  const { data } = await supabase
    .from("study_materials")
    .select("id, title, slug, description, resource_category, file_type, file_size_label, language_label, exams(title, slug)")
    .eq("publication_status", "published")
    .is("archived_at", null)
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(limit);
  return (data ?? []).map((m) => ({
    ...m,
    exams: one(m.exams),
  })) as unknown as PublicStudyMaterialRow[];
}

export async function getPublishedQuestionPapers(examSlug?: string, year?: number): Promise<PublicQuestionPaperRow[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    let list = db.question_papers.filter((p) => p.publication_status === "published" && !p.archived_at);
    if (examSlug) {
      const ex = db.exams.find((e) => e.slug === examSlug);
      list = ex ? list.filter((p) => p.exam_id === ex.id) : [];
    }
    if (year) {
      list = list.filter((p) => Number(p.exam_year) === year);
    }
    return list.map((p) => ({
      ...p,
      exams: db.exams.find((e) => e.id === p.exam_id) ?? null,
      question_paper_files: db.question_paper_files.filter((f) => f.question_paper_id === p.id),
    })) as unknown as PublicQuestionPaperRow[];
  }

  let query = supabase
    .from("question_papers")
    .select(
      "id, title, slug, exam_year, language_label, paper_type, description, exams(id, title, slug), question_paper_files(id, file_label, external_url, is_download_allowed, media_assets(public_url))"
    )
    .eq("publication_status", "published")
    .is("archived_at", null);

  if (examSlug) {
    const { data: ex } = await supabase.from("exams").select("id").eq("slug", examSlug).maybeSingle();
    if (!ex) return [];
    query = query.eq("exam_id", ex.id);
  }
  if (year) {
    query = query.eq("exam_year", year);
  }

  const { data } = await query.order("exam_year", { ascending: false });
  return (data ?? []).map((paper) => ({
    ...paper,
    exams: one(paper.exams),
    question_paper_files: (paper.question_paper_files ?? []).map((f) => ({
      ...f,
      media_assets: one(f.media_assets),
    })),
  })) as unknown as PublicQuestionPaperRow[];
}

export async function getActivePromotionalBanner(context: string = "global") {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    return (
      db.promotional_banners.find(
        (b) => b.is_active && (b.placement_context === context || b.placement_context === "global")
      ) ?? null
    );
  }

  const { data } = await supabase
    .from("promotional_banners")
    .select("*")
    .eq("is_active", true)
    .in("placement_context", [context, "global"])
    .order("priority", { ascending: false })
    .limit(1)
    .maybeSingle();

  return data;
}

export async function getActiveAdvertisement(slotKey: string): Promise<PublicAdRow | null> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const placement = db.advertisement_placements.find((p) => p.slot_key === slotKey && p.is_enabled);
    if (!placement) return null;
    return (db.advertisements.find((a) => a.placement_id === placement.id && a.is_active) ?? null) as PublicAdRow | null;
  }

  const { data: placement } = await supabase
    .from("advertisement_placements")
    .select("id, is_enabled")
    .eq("slot_key", slotKey)
    .maybeSingle();

  if (!placement || !placement.is_enabled) return null;

  const today = new Date().toISOString().slice(0, 10);
  const { data: ads } = await supabase
    .from("advertisements")
    .select(
      `
      id, ad_title, description, destination_url, is_sponsored, sponsor_label, device_visibility, start_date, end_date,
      desktop_media:media_assets!advertisements_desktop_media_id_fkey(public_url, alt_text),
      mobile_media:media_assets!advertisements_mobile_media_id_fkey(public_url, alt_text)
      `
    )
    .eq("placement_id", placement.id)
    .eq("is_active", true)
    .order("priority", { ascending: false });

  const eligible = (ads ?? []).find((ad) => {
    if (ad.start_date && today < ad.start_date) return false;
    if (ad.end_date && today > ad.end_date) return false;
    return true;
  });

  return (eligible ?? null) as unknown as PublicAdRow | null;
}

export async function getCmsPageBySlug(slug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return getPreviewDb().cms_pages.find((p) => p.slug === slug && p.publication_status === "published") ?? null;
  }

  const { data } = await supabase
    .from("cms_pages")
    .select("*")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .maybeSingle();

  return data;
}

export async function runGlobalSearch(queryText: string) {
  const supabase = createSupabasePublicClient();
  if (queryText.trim().length < 2) return [];
  if (!supabase) return queryPreviewGlobalSearch(queryText);

  const { data, error } = await supabase.rpc("global_search", {
    search_query: queryText.trim(),
    limit_per_group: 8,
  });

  if (error) return [];
  return (data ?? []) as Array<{
    result_group: string;
    id: string;
    title: string;
    slug: string;
    url_path: string;
    subtitle: string | null;
    rank: number;
  }>;
}

export async function getSyllabusForExam(examSlug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const exam = db.exams.find((e) => e.slug === examSlug && e.publication_status === "published");
    if (!exam) return null;
    const activeSyllabus = db.syllabuses.find((s) => s.exam_id === exam.id && s.publication_status === "published") ?? null;
    const subjects = activeSyllabus
      ? db.syllabus_subjects
          .filter((sub) => sub.syllabus_id === activeSyllabus.id)
          .map((sub) => ({
            ...sub,
            syllabus_topics: db.syllabus_topics.filter((t) => t.subject_id === sub.id && t.publication_status === "published"),
          }))
      : [];
    return {
      exam: exam as { id: string; title: string; slug: string },
      activeSyllabus: activeSyllabus as Record<string, unknown> & {
        version_label?: string;
        official_syllabus_reference?: string | null;
        editorial_disclaimer?: string | null;
        overview_html?: string;
        official_pdf_url?: string | null;
        media_assets?: { public_url?: string | null } | null;
      } | null,
      subjects: subjects as Array<{
        id: string;
        title: string;
        slug: string;
        description?: string | null;
        syllabus_topics?: Array<{ id: string; title: string; slug: string }>;
      }>,
    };
  }

  const { data: exam } = await supabase
    .from("exams")
    .select("id, title, slug")
    .eq("slug", examSlug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (!exam) return null;

  const { data: syllabuses } = await supabase
    .from("syllabuses")
    .select("*, media_assets(public_url)")
    .eq("exam_id", exam.id)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .order("is_current", { ascending: false });

  const activeSyllabus = syllabuses?.[0] ?? null;
  const { data: subjects } = activeSyllabus
    ? await supabase
        .from("syllabus_subjects")
        .select("*, syllabus_topics(id, title, slug, sort_order)")
        .eq("syllabus_id", activeSyllabus.id)
        .eq("publication_status", "published")
        .order("sort_order")
    : { data: [] };

  return { exam, activeSyllabus, subjects: subjects ?? [] };
}

export async function getSyllabusSubjectDetail(examSlug: string, subjectSlug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const exam = db.exams.find((e) => e.slug === examSlug && e.publication_status === "published");
    if (!exam) return null;
    const sylIds = new Set(db.syllabuses.filter((s) => s.exam_id === exam.id).map((s) => s.id));
    const subject = db.syllabus_subjects.find((s) => sylIds.has(s.syllabus_id) && s.slug === subjectSlug);
    if (!subject) return null;
    return {
      exam: exam as { id: string; title: string; slug: string },
      subject: subject as { id: string; title: string; slug: string; description?: string | null; official_reference?: string | null },
      units: db.syllabus_units.filter((u) => u.subject_id === subject.id) as Array<{ id: string; title: string; description?: string | null }>,
      topics: db.syllabus_topics.filter((t) => t.subject_id === subject.id && t.publication_status === "published") as Array<{
        id: string;
        unit_id?: string | null;
        title: string;
        slug: string;
        official_syllabus_reference?: string | null;
        difficulty_level?: string | null;
        historical_frequency_note?: string | null;
        introduction_html?: string;
        what_to_learn_html?: string;
        detailed_concepts_html?: string;
        important_formulas_facts_html?: string;
        common_question_types_html?: string;
      }>,
    };
  }

  const { data: exam } = await supabase.from("exams").select("id, title, slug").eq("slug", examSlug).maybeSingle();
  if (!exam) return null;
  const { data: syllabuses } = await supabase.from("syllabuses").select("id").eq("exam_id", exam.id).eq("publication_status", "published");
  const syllabusIds = (syllabuses ?? []).map((s) => s.id);
  if (syllabusIds.length === 0) return null;

  const { data: subject } = await supabase
    .from("syllabus_subjects")
    .select("*")
    .in("syllabus_id", syllabusIds)
    .eq("slug", subjectSlug)
    .maybeSingle();
  if (!subject) return null;

  const [{ data: units }, { data: topics }] = await Promise.all([
    supabase.from("syllabus_units").select("*").eq("subject_id", subject.id).order("sort_order"),
    supabase.from("syllabus_topics").select("*").eq("subject_id", subject.id).eq("publication_status", "published").order("sort_order"),
  ]);

  return { exam, subject, units: units ?? [], topics: topics ?? [] };
}

export async function getSyllabusTopicDetail(examSlug: string, subjectSlug: string, topicSlug: string) {
  const detail = await getSyllabusSubjectDetail(examSlug, subjectSlug);
  if (!detail) return null;
  const topic = detail.topics.find((t: { slug: string }) => t.slug === topicSlug);
  if (!topic) return null;

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    return {
      exam: detail.exam,
      subject: detail.subject,
      topic,
      subtopics: db.syllabus_subtopics.filter((st) => st.topic_id === topic.id) as Array<{ id: string; title: string; summary?: string | null }>,
      linkedMaterials: db.study_materials.filter((m) => m.topic_id === topic.id && m.publication_status === "published") as Array<{ id: string; slug: string; title: string; resource_category: string }>,
      siblingTopics: detail.topics.filter((t: { id: string }) => t.id !== topic.id).slice(0, 8),
    };
  }

  const [{ data: subtopics }, { data: linkedMaterials }] = await Promise.all([
    supabase.from("syllabus_subtopics").select("*").eq("topic_id", topic.id).order("sort_order"),
    supabase.from("study_materials").select("id, title, slug, resource_category").eq("topic_id", topic.id).eq("publication_status", "published"),
  ]);

  return {
    exam: detail.exam,
    subject: detail.subject,
    topic,
    subtopics: subtopics ?? [],
    linkedMaterials: linkedMaterials ?? [],
    siblingTopics: detail.topics.filter((t: { id: string }) => t.id !== topic.id).slice(0, 8),
  };
}

export async function getStudyMaterialBySlug(slug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const m = db.study_materials.find((x) => x.slug === slug && x.publication_status === "published");
    if (!m) return null;
    return {
      ...m,
      exams: db.exams.find((e) => e.id === m.exam_id) ?? null,
      media_assets: null,
    };
  }

  const { data } = await supabase
    .from("study_materials")
    .select("*, exams(title, slug), media_assets(public_url, file_name)")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .maybeSingle();

  if (!data) return null;
  return { ...data, exams: one(data.exams), media_assets: one(data.media_assets) };
}

export async function getArticleBySlug(slug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const art = db.articles.find((a) => a.slug === slug && a.publication_status === "published");
    if (!art) return null;
    return {
      article: {
        ...art,
        article_categories: db.article_categories.find((c) => c.id === art.article_category_id) ?? null,
        authors: db.authors.find((au) => au.id === art.author_id) ?? null,
      },
      faqs: db.faqs.filter((f) => f.entity_type === "article" && f.entity_id === art.id && f.is_published),
    };
  }

  const { data: article } = await supabase
    .from("articles")
    .select("*, article_categories(name, slug), authors(name, role_title, bio)")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .maybeSingle();

  if (!article) return null;
  const { data: faqs } = await supabase
    .from("faqs")
    .select("*")
    .eq("entity_type", "article")
    .eq("entity_id", article.id)
    .eq("is_published", true)
    .order("sort_order");

  return {
    article: { ...article, article_categories: one(article.article_categories), authors: one(article.authors) },
    faqs: faqs ?? [],
  };
}

export async function getCurrentAffairsBySlug(slug: string) {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    const ca = db.current_affairs.find((c) => c.slug === slug && c.publication_status === "published");
    if (!ca) return null;
    return {
      ...ca,
      current_affairs_categories: db.current_affairs_categories.find((c) => c.id === ca.category_id) ?? null,
      authors: db.authors.find((au) => au.id === ca.author_id) ?? null,
    };
  }

  const { data } = await supabase
    .from("current_affairs")
    .select("*, current_affairs_categories(name, slug), authors(name)")
    .eq("slug", slug)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .maybeSingle();
  if (!data) return null;
  return { ...data, current_affairs_categories: one(data.current_affairs_categories), authors: one(data.authors) };
}

export async function getPublishedCourses() {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return getPreviewDb().courses.filter((c) => c.publication_status === "published");
  }
  const { data } = await supabase
    .from("courses")
    .select("*, exams(title, slug)")
    .eq("publication_status", "published")
    .order("sort_order");
  return data ?? [];
}

export async function getActiveOfficialSources() {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    return db.official_sources.map((s) => ({
      ...s,
      organisations: db.organisations.find((o) => o.id === s.organisation_id) ?? null,
      states: db.states.find((st) => st.id === s.state_id) ?? null,
    }));
  }
  const { data } = await supabase
    .from("official_sources")
    .select("*, organisations(name), states(name)")
    .eq("source_status", "active")
    .order("source_name");
  return data ?? [];
}

export async function getHomepageFaqs(
  limit = 5
): Promise<Array<{ id: string; question: string; answer: string }>> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return getPreviewDb()
      .faqs.filter((f) => f.is_published)
      .slice(0, limit)
      .map((f) => ({
        id: String(f.id ?? ""),
        question: String(f.question ?? ""),
        answer: String(f.answer ?? ""),
      }));
  }
  const { data } = await supabase
    .from("faqs")
    .select("id, question, answer")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .limit(limit);
  return (data ?? []).map((f) => ({
    id: String(f.id),
    question: String(f.question),
    answer: String(f.answer),
  }));
}

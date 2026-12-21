import { createSupabasePublicClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

type Row = Record<string, unknown>;

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

function one<T>(v: T | T[] | null | undefined): T | null {
  if (!v) return null;
  return Array.isArray(v) ? (v[0] ?? null) : v;
}

export const GUIDE_TYPE_LABEL: Record<string, string> = {
  preparation: "Preparation",
  daf: "Application form (DAF)",
  common_questions: "Common questions",
  dress_conduct: "Dress and conduct",
  marking: "How marks are given",
  other: "Guide",
};

export const OUTCOME_LABEL: Record<string, string> = {
  selected: "Selected",
  not_selected: "Not selected",
  awaiting: "Awaiting result",
  not_shared: "Result not shared",
};

export interface InterviewGuideSummary {
  id: string;
  title: string;
  slug: string;
  guideType: string;
  summary: string;
  exam: { slug: string; title: string } | null;
  updatedAt: string | null;
}

export interface InterviewGuideDetail extends InterviewGuideSummary {
  bodyHtml: string;
  seoTitle: string | null;
  metaDescription: string | null;
}

/** Only public columns: never contact, ip_hash or editor notes. */
export interface InterviewExperience {
  id: string;
  slug: string;
  examName: string;
  exam: { slug: string; title: string } | null;
  postName: string | null;
  year: number | null;
  boardName: string | null;
  durationMinutes: number | null;
  outcome: string;
  questionsText: string;
  experienceText: string | null;
  tipsText: string | null;
  displayName: string | null;
  publishedAt: string | null;
}

export interface InterviewExam {
  id: string;
  title: string;
  slug: string;
  shortName: string | null;
  category: string | null;
  hasGuide: boolean;
}

const EXPERIENCE_COLUMNS =
  "id, slug, exam_name, post_name, interview_year, board_name, duration_minutes, outcome, questions_text, experience_text, tips_text, display_name, published_at, created_at, exams(slug, title, publication_status)";

function toGuide(row: Row, exam: { slug: string; title: string } | null): InterviewGuideSummary {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    guideType: String(row.guide_type ?? "other"),
    summary: String(row.summary ?? ""),
    exam,
    updatedAt: str(row.updated_at) ?? str(row.published_at),
  };
}

function toExperience(row: Row, exam: { slug: string; title: string } | null): InterviewExperience {
  return {
    id: String(row.id),
    slug: String(row.slug),
    examName: String(row.exam_name),
    exam,
    postName: str(row.post_name),
    year: typeof row.interview_year === "number" ? row.interview_year : null,
    boardName: str(row.board_name),
    durationMinutes: typeof row.duration_minutes === "number" ? row.duration_minutes : null,
    outcome: String(row.outcome ?? "not_shared"),
    questionsText: String(row.questions_text ?? ""),
    experienceText: str(row.experience_text),
    tipsText: str(row.tips_text),
    displayName: str(row.display_name),
    publishedAt: str(row.published_at) ?? str(row.created_at),
  };
}

function previewExam(id: unknown): { slug: string; title: string } | null {
  const e = getPreviewDb().exams.find((x) => x.id === id && x.publication_status === "published");
  return e ? { slug: String(e.slug), title: String(e.title) } : null;
}

export async function getInterviewGuides(examSlug?: string): Promise<InterviewGuideSummary[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return getPreviewDb()
      .interview_guides.filter((g) => g.publication_status === "published" && !g.archived_at)
      .map((g) => toGuide(g, previewExam(g.exam_id)))
      .filter((g) => !examSlug || g.exam?.slug === examSlug)
      .sort((a, b) => a.title.localeCompare(b.title));
  }
  const { data } = await supabase
    .from("interview_guides")
    .select("id, title, slug, guide_type, summary, sort_order, updated_at, published_at, exams(slug, title, publication_status)")
    .eq("publication_status", "published")
    .is("archived_at", null)
    .order("sort_order")
    .limit(200);
  return ((data ?? []) as Row[])
    .map((row) => {
      const e = one(row.exams as { slug: string; title: string; publication_status: string } | null);
      return toGuide(row, e?.publication_status === "published" ? { slug: e.slug, title: e.title } : null);
    })
    .filter((g) => !examSlug || g.exam?.slug === examSlug);
}

export async function getInterviewGuideBySlug(slug: string): Promise<InterviewGuideDetail | null> {
  const supabase = createSupabasePublicClient();
  let row: Row | null;
  let exam: { slug: string; title: string } | null;
  if (!supabase) {
    row = getPreviewDb().interview_guides.find((g) => g.slug === slug && g.publication_status === "published" && !g.archived_at) ?? null;
    if (!row) return null;
    exam = previewExam(row.exam_id);
  } else {
    const { data } = await supabase
      .from("interview_guides")
      .select("*, exams(slug, title, publication_status)")
      .eq("slug", slug)
      .eq("publication_status", "published")
      .is("archived_at", null)
      .maybeSingle();
    if (!data) return null;
    row = data as Row;
    const e = one(row.exams as { slug: string; title: string; publication_status: string } | null);
    exam = e?.publication_status === "published" ? { slug: e.slug, title: e.title } : null;
  }
  return {
    ...toGuide(row, exam),
    bodyHtml: String(row.body_html ?? ""),
    seoTitle: str(row.seo_title),
    metaDescription: str(row.meta_description),
  };
}

/**
 * Published experiences. The table isn't publicly readable (it holds contact
 * details), so this reads with the service role and selects public columns only.
 */
export async function getInterviewExperiences(options: { examSlug?: string; limit?: number } = {}): Promise<InterviewExperience[]> {
  const limit = options.limit ?? 50;
  const publicClient = createSupabasePublicClient();
  if (!publicClient) {
    return getPreviewDb()
      .interview_experiences.filter((x) => x.status === "published")
      .map((x) => toExperience(x, previewExam(x.exam_id)))
      .filter((x) => !options.examSlug || x.exam?.slug === options.examSlug)
      .sort((a, b) => String(b.publishedAt).localeCompare(String(a.publishedAt)))
      .slice(0, limit);
  }
  const service = createSupabaseServiceClient();
  if (!service) return [];
  const { data } = await service
    .from("interview_experiences")
    .select(EXPERIENCE_COLUMNS)
    .eq("status", "published")
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(options.examSlug ? 500 : limit);
  return ((data ?? []) as Row[])
    .map((row) => {
      const e = one(row.exams as { slug: string; title: string; publication_status: string } | null);
      return toExperience(row, e?.publication_status === "published" ? { slug: e.slug, title: e.title } : null);
    })
    .filter((x) => !options.examSlug || x.exam?.slug === options.examSlug)
    .slice(0, limit);
}

export async function getInterviewExperienceBySlug(slug: string): Promise<InterviewExperience | null> {
  if (!/^[a-z0-9-]{1,160}$/.test(slug)) return null;
  const publicClient = createSupabasePublicClient();
  if (!publicClient) {
    const row = getPreviewDb().interview_experiences.find((x) => x.slug === slug && x.status === "published");
    return row ? toExperience(row, previewExam(row.exam_id)) : null;
  }
  const service = createSupabaseServiceClient();
  if (!service) return null;
  const { data } = await service.from("interview_experiences").select(EXPERIENCE_COLUMNS).eq("slug", slug).eq("status", "published").maybeSingle();
  if (!data) return null;
  const row = data as Row;
  const e = one(row.exams as { slug: string; title: string; publication_status: string } | null);
  return toExperience(row, e?.publication_status === "published" ? { slug: e.slug, title: e.title } : null);
}

/** Exams with an interview stage, for the Interview Corner and the share form. */
export async function getInterviewExams(): Promise<InterviewExam[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const db = getPreviewDb();
    return db.exams
      .filter((e) => e.publication_status === "published" && e.has_interview === true)
      .map((e) => ({
        id: String(e.id),
        title: String(e.title),
        slug: String(e.slug),
        shortName: str(e.short_name),
        category: str(db.exam_categories.find((c) => c.id === e.exam_category_id)?.name),
        hasGuide: Boolean(str(e.interview_html)),
      }));
  }
  const { data } = await supabase
    .from("exams")
    .select("id, title, slug, short_name, interview_html, exam_categories(name)")
    .eq("publication_status", "published")
    .eq("has_interview", true)
    .order("title")
    .limit(300);
  return ((data ?? []) as Row[]).map((e) => ({
    id: String(e.id),
    title: String(e.title),
    slug: String(e.slug),
    shortName: str(e.short_name),
    category: str(one(e.exam_categories as { name: string } | null)?.name),
    hasGuide: Boolean(str(e.interview_html)),
  }));
}

/** Splits a candidate's question list into lines, dropping bullets and numbering. */
export function splitQuestions(text: string): string[] {
  return text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((l) => l.replace(/^\s*(?:[-*•]|\d+[.)]|Q\d*[.:)])\s*/i, "").trim())
    .filter((l) => l.length > 0)
    .slice(0, 80);
}

import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { INDIA_STATES, INDIA_UNION_TERRITORIES } from "@/lib/constants/india-geography";

export type GkScope = "india" | "state" | "ut";

export interface GkNoteSummary {
  id: string;
  title: string;
  slug: string;
  scope: GkScope;
  subject: string;
  summary: string;
  placeSlug: string | null;
  placeName: string | null;
  updatedAt: string | null;
}

export interface GkNoteDetail extends GkNoteSummary {
  bodyHtml: string;
  mostAskedHtml: string | null;
  quizText: string | null;
  pdfUrl: string | null;
  sourceNote: string | null;
  publishedAt: string | null;
  seoTitle: string | null;
  metaDescription: string | null;
  exam: { slug: string; title: string } | null;
}

export interface GkPlace {
  slug: string;
  name: string;
  scope: "state" | "ut";
}

type Row = Record<string, unknown>;

/** Every state and UT, in the official order, for the library's place grid. */
export function getGkPlaces(): GkPlace[] {
  return [
    ...INDIA_STATES.map((s) => ({ slug: s.slug, name: s.name, scope: "state" as const })),
    ...INDIA_UNION_TERRITORIES.map((u) => ({ slug: u.slug, name: u.name, scope: "ut" as const })),
  ];
}

export function findGkPlace(slug: string): GkPlace | null {
  return getGkPlaces().find((p) => p.slug === slug) ?? null;
}

function str(v: unknown): string | null {
  return typeof v === "string" && v.trim() ? v : null;
}

function toSummary(row: Row, place: { slug: string; name: string } | null): GkNoteSummary {
  return {
    id: String(row.id),
    title: String(row.title),
    slug: String(row.slug),
    scope: (row.scope as GkScope) ?? "india",
    subject: String(row.subject ?? "other"),
    summary: String(row.summary ?? ""),
    placeSlug: place?.slug ?? null,
    placeName: place?.name ?? null,
    updatedAt: str(row.updated_at) ?? str(row.published_at),
  };
}

const SUMMARY_COLUMNS = "id, title, slug, scope, subject, summary, sort_order, updated_at, published_at, states(slug, name), union_territories(slug, name)";

function onePlace(row: Row): { slug: string; name: string } | null {
  const pick = (v: unknown) => (Array.isArray(v) ? (v[0] ?? null) : (v ?? null)) as { slug: string; name: string } | null;
  return row.scope === "ut" ? pick(row.union_territories) : row.scope === "state" ? pick(row.states) : null;
}

const bySortThenTitle = (a: Row, b: Row) =>
  Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0) || String(a.title).localeCompare(String(b.title));

function previewPublished(): Array<{ row: Row; place: { slug: string; name: string } | null }> {
  const db = getPreviewDb();
  return db.gk_notes
    .filter((n) => n.publication_status === "published" && !n.archived_at)
    .map((row) => {
      const ref = row.scope === "ut" ? db.union_territories.find((u) => u.id === row.ut_id) : row.scope === "state" ? db.states.find((s) => s.id === row.state_id) : null;
      return { row, place: ref ? { slug: String(ref.slug), name: String(ref.name) } : null };
    });
}

/** Notes for one place: `india`, a state slug, or a UT slug. */
export async function getGkNotesFor(scope: GkScope, placeSlug?: string): Promise<GkNoteSummary[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return previewPublished()
      .filter(({ row, place }) => row.scope === scope && (scope === "india" || place?.slug === placeSlug))
      .sort((a, b) => bySortThenTitle(a.row, b.row))
      .map(({ row, place }) => toSummary(row, place));
  }

  let query = supabase.from("gk_notes").select(SUMMARY_COLUMNS).eq("publication_status", "published").is("archived_at", null).eq("scope", scope);
  if (scope === "state" && placeSlug) {
    const { data: state } = await supabase.from("states").select("id").eq("slug", placeSlug).maybeSingle();
    if (!state) return [];
    query = query.eq("state_id", state.id);
  } else if (scope === "ut" && placeSlug) {
    const { data: ut } = await supabase.from("union_territories").select("id").eq("slug", placeSlug).maybeSingle();
    if (!ut) return [];
    query = query.eq("ut_id", ut.id);
  }
  const { data } = await query.order("sort_order").order("title").limit(500);
  return ((data ?? []) as Row[]).map((row) => toSummary(row, onePlace(row)));
}

/** Note counts per place slug ("india" for India GK), for the library hub. */
export async function getGkCoverage(): Promise<Map<string, number>> {
  const counts = new Map<string, number>();
  const add = (key: string) => counts.set(key, (counts.get(key) ?? 0) + 1);
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    for (const { row, place } of previewPublished()) add(row.scope === "india" ? "india" : (place?.slug ?? "unknown"));
    return counts;
  }
  const { data } = await supabase
    .from("gk_notes")
    .select("scope, states(slug), union_territories(slug)")
    .eq("publication_status", "published")
    .is("archived_at", null)
    .limit(5000);
  for (const row of (data ?? []) as Row[]) {
    if (row.scope === "india") add("india");
    else add(onePlace({ ...row, states: row.states, union_territories: row.union_territories })?.slug ?? "unknown");
  }
  return counts;
}

export async function getRecentGkNotes(limit = 6): Promise<GkNoteSummary[]> {
  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return previewPublished()
      .sort((a, b) => String(b.row.updated_at ?? "").localeCompare(String(a.row.updated_at ?? "")))
      .slice(0, limit)
      .map(({ row, place }) => toSummary(row, place));
  }
  const { data } = await supabase
    .from("gk_notes")
    .select(SUMMARY_COLUMNS)
    .eq("publication_status", "published")
    .is("archived_at", null)
    .order("updated_at", { ascending: false })
    .limit(limit);
  return ((data ?? []) as Row[]).map((row) => toSummary(row, onePlace(row)));
}

export async function getGkNoteBySlug(slug: string): Promise<GkNoteDetail | null> {
  const supabase = createSupabasePublicClient();
  let row: Row | null = null;
  let place: { slug: string; name: string } | null = null;
  let exam: { slug: string; title: string } | null = null;

  if (!supabase) {
    const found = previewPublished().find(({ row: r }) => r.slug === slug);
    if (!found) return null;
    row = found.row;
    place = found.place;
    const e = getPreviewDb().exams.find((x) => x.id === row!.exam_id && x.publication_status === "published");
    exam = e ? { slug: String(e.slug), title: String(e.title) } : null;
  } else {
    const { data } = await supabase
      .from("gk_notes")
      .select("*, states(slug, name), union_territories(slug, name), exams(slug, title, publication_status)")
      .eq("slug", slug)
      .eq("publication_status", "published")
      .is("archived_at", null)
      .maybeSingle();
    if (!data) return null;
    row = data as Row;
    place = onePlace(row);
    const e = (Array.isArray(row.exams) ? row.exams[0] : row.exams) as { slug: string; title: string; publication_status: string } | null;
    exam = e && e.publication_status === "published" ? { slug: e.slug, title: e.title } : null;
  }

  return {
    ...toSummary(row, place),
    bodyHtml: String(row.body_html ?? ""),
    mostAskedHtml: str(row.most_asked_html),
    quizText: str(row.quiz_text),
    pdfUrl: str(row.pdf_url),
    sourceNote: str(row.source_note),
    publishedAt: str(row.published_at),
    seoTitle: str(row.seo_title),
    metaDescription: str(row.meta_description),
    exam,
  };
}

/**
 * GK for one exam: notes tagged to it, plus (for state exams) all of that
 * state's notes, plus India GK. Returned as groups, most specific first.
 */
export async function getGkForExam(examSlug: string): Promise<{
  exam: { id: string; title: string; slug: string; shortName: string | null; place: GkPlace | null };
  tagged: GkNoteSummary[];
  placeNotes: GkNoteSummary[];
  india: GkNoteSummary[];
} | null> {
  const supabase = createSupabasePublicClient();
  let exam: Row | null = null;
  let placeSlug: string | null = null;

  if (!supabase) {
    const db = getPreviewDb();
    exam = db.exams.find((e) => e.slug === examSlug && e.publication_status === "published") ?? null;
    if (!exam) return null;
    const state = db.states.find((s) => s.id === exam!.state_id);
    placeSlug = state ? String(state.slug) : null;
  } else {
    const { data } = await supabase
      .from("exams")
      .select("id, title, slug, short_name, state_id, states(slug)")
      .eq("slug", examSlug)
      .eq("publication_status", "published")
      .maybeSingle();
    if (!data) return null;
    exam = data as Row;
    const st = (Array.isArray(exam.states) ? exam.states[0] : exam.states) as { slug: string } | null;
    placeSlug = st?.slug ?? null;
  }

  const place = placeSlug ? findGkPlace(placeSlug) : null;
  const [placeNotes, india] = await Promise.all([
    place ? getGkNotesFor(place.scope, place.slug) : Promise.resolve([]),
    getGkNotesFor("india"),
  ]);

  let tagged: GkNoteSummary[] = [];
  if (!supabase) {
    tagged = previewPublished()
      .filter(({ row }) => row.exam_id === exam!.id)
      .map(({ row, place: p }) => toSummary(row, p));
  } else {
    const { data } = await supabase
      .from("gk_notes")
      .select(SUMMARY_COLUMNS)
      .eq("publication_status", "published")
      .is("archived_at", null)
      .eq("exam_id", String(exam.id))
      .order("sort_order")
      .limit(200);
    tagged = ((data ?? []) as Row[]).map((row) => toSummary(row, onePlace(row)));
  }
  const taggedIds = new Set(tagged.map((n) => n.id));

  return {
    exam: { id: String(exam.id), title: String(exam.title), slug: String(exam.slug), shortName: str(exam.short_name), place },
    tagged,
    placeNotes: placeNotes.filter((n) => !taggedIds.has(n.id)),
    india: india.filter((n) => !taggedIds.has(n.id)),
  };
}

/** Group notes by subject in the library's subject order. */
export function groupBySubject<T extends { subject: string }>(notes: T[], order: readonly { key: string }[]): Array<{ subject: string; notes: T[] }> {
  return order
    .map((s) => ({ subject: s.key, notes: notes.filter((n) => n.subject === s.key) }))
    .filter((g) => g.notes.length > 0)
    .concat(
      notes.some((n) => !order.some((s) => s.key === n.subject))
        ? [{ subject: "other", notes: notes.filter((n) => !order.some((s) => s.key === n.subject)) }]
        : []
    );
}

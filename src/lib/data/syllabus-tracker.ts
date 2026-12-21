import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export interface TrackerTopic {
  id: string;
  title: string;
  slug: string;
}

export interface TrackerUnit {
  id: string | null;
  title: string | null;
  topics: TrackerTopic[];
}

export interface TrackerSubject {
  id: string;
  title: string;
  slug: string;
  description: string | null;
  units: TrackerUnit[];
}

export interface TrackerSyllabus {
  id: string;
  title: string;
  stageName: string | null;
  stageOrder: number;
  versionLabel: string | null;
  overviewHtml: string | null;
  pdfUrl: string | null;
  officialReference: string | null;
  disclaimer: string | null;
  updatedAt: string | null;
  subjects: TrackerSubject[];
}

export interface SyllabusTrackerData {
  exam: { id: string; title: string; slug: string; shortName: string | null };
  syllabuses: TrackerSyllabus[];
}

type Row = Record<string, unknown>;

const bySort = (a: Row, b: Row) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0);

function str(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value : null;
}

/** Subjects → units → topics, with topics that have no unit grouped first. */
export function assembleSubjects(subjects: Row[], units: Row[], topics: Row[]): TrackerSubject[] {
  return [...subjects].sort(bySort).map((subject) => {
    const subjectUnits = units.filter((u) => u.subject_id === subject.id).sort(bySort);
    const subjectTopics = topics.filter((t) => t.subject_id === subject.id).sort(bySort);
    const toTopic = (t: Row): TrackerTopic => ({ id: String(t.id), title: String(t.title), slug: String(t.slug) });
    const unitIds = new Set(subjectUnits.map((u) => u.id));

    const loose = subjectTopics.filter((t) => !t.unit_id || !unitIds.has(t.unit_id));
    const grouped: TrackerUnit[] = subjectUnits
      .map((u) => ({
        id: String(u.id),
        title: String(u.title),
        topics: subjectTopics.filter((t) => t.unit_id === u.id).map(toTopic),
      }))
      .filter((u) => u.topics.length > 0);

    return {
      id: String(subject.id),
      title: String(subject.title),
      slug: String(subject.slug),
      description: str(subject.description),
      units: [...(loose.length > 0 ? [{ id: null, title: null, topics: loose.map(toTopic) }] : []), ...grouped],
    };
  });
}

function pickCurrent(rows: Row[]): Row[] {
  const current = rows.filter((s) => s.is_current !== false);
  return current.length > 0 ? current : rows.slice(0, 1);
}

function toSyllabus(s: Row, stage: Row | null, subjects: TrackerSubject[]): TrackerSyllabus {
  const media = s.media_assets as { public_url?: string | null } | null | undefined;
  return {
    id: String(s.id),
    title: String(s.title),
    stageName: str(stage?.name),
    stageOrder: stage ? Number(stage.stage_order ?? 0) : 999,
    versionLabel: str(s.version_label),
    overviewHtml: str(s.overview_html),
    pdfUrl: str(media?.public_url) ?? str(s.official_pdf_url),
    officialReference: str(s.official_syllabus_reference),
    disclaimer: str(s.editorial_disclaimer),
    updatedAt: str(s.updated_at),
    subjects,
  };
}

/** Every current syllabus of an exam (prelims, mains, …) for the syllabus page and tracker. */
export async function getSyllabusTracker(examSlug: string): Promise<SyllabusTrackerData | null> {
  const supabase = createSupabasePublicClient();

  if (!supabase) {
    const db = getPreviewDb();
    const exam = db.exams.find((e) => e.slug === examSlug && e.publication_status === "published");
    if (!exam) return null;
    const syllabuses = pickCurrent(
      db.syllabuses.filter((s) => s.exam_id === exam.id && s.publication_status === "published" && !s.archived_at)
    );
    const result = syllabuses.map((s) => {
      const subjects = db.syllabus_subjects.filter((x) => x.syllabus_id === s.id && x.publication_status !== "draft" && x.publication_status !== "archived");
      const subjectIds = new Set(subjects.map((x) => x.id));
      return toSyllabus(
        s,
        db.exam_stages.find((st) => st.id === s.exam_stage_id) ?? null,
        assembleSubjects(
          subjects,
          db.syllabus_units.filter((u) => subjectIds.has(u.subject_id)),
          db.syllabus_topics.filter((t) => subjectIds.has(t.subject_id) && t.publication_status === "published")
        )
      );
    });
    return {
      exam: { id: String(exam.id), title: String(exam.title), slug: String(exam.slug), shortName: str(exam.short_name) },
      syllabuses: result.sort((a, b) => a.stageOrder - b.stageOrder),
    };
  }

  const { data: exam } = await supabase
    .from("exams")
    .select("id, title, slug, short_name")
    .eq("slug", examSlug)
    .eq("publication_status", "published")
    .maybeSingle();
  if (!exam) return null;

  const { data: syllabusRows } = await supabase
    .from("syllabuses")
    .select("*, media_assets(public_url), exam_stages(name, stage_order)")
    .eq("exam_id", exam.id)
    .eq("publication_status", "published")
    .is("archived_at", null);
  const syllabuses = pickCurrent((syllabusRows ?? []) as Row[]);
  const syllabusIds = syllabuses.map((s) => String(s.id));

  const { data: subjectRows } = syllabusIds.length
    ? await supabase.from("syllabus_subjects").select("*").in("syllabus_id", syllabusIds).eq("publication_status", "published")
    : { data: [] };
  const subjectIds = (subjectRows ?? []).map((s) => String(s.id));

  const [{ data: unitRows }, { data: topicRows }] = subjectIds.length
    ? await Promise.all([
        supabase.from("syllabus_units").select("id, subject_id, title, sort_order").in("subject_id", subjectIds),
        supabase
          .from("syllabus_topics")
          .select("id, subject_id, unit_id, title, slug, sort_order")
          .in("subject_id", subjectIds)
          .eq("publication_status", "published"),
      ])
    : [{ data: [] }, { data: [] }];

  const result = syllabuses.map((s) => {
    const stage = Array.isArray(s.exam_stages) ? (s.exam_stages[0] ?? null) : ((s.exam_stages as Row | null) ?? null);
    const subjects = ((subjectRows ?? []) as Row[]).filter((x) => x.syllabus_id === s.id);
    return toSyllabus(s, stage, assembleSubjects(subjects, (unitRows ?? []) as Row[], (topicRows ?? []) as Row[]));
  });

  return {
    exam: { id: String(exam.id), title: String(exam.title), slug: String(exam.slug), shortName: str(exam.short_name) },
    syllabuses: result.sort((a, b) => a.stageOrder - b.stageOrder),
  };
}

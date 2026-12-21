/**
 * Pure steps of the intake workflow: parsed reply → draft payload, the
 * verification checklist, and the old → new comparison for updates.
 */
import {
  CRITICAL_FIELD_KEYS,
  NOTIFICATION_FIELDS,
  TABLE_SECTIONS,
  listToHtml,
  matchByName,
  type ParsedNotificationDraft,
  type ParsedDate,
  type ParsedEligibility,
  type ParsedFee,
  type ParsedVacancy,
  type TableKey,
} from "@/lib/intake/notification-format";
import { slugify } from "@/lib/seo/metadata";

export interface RefItem {
  id: string;
  name: string;
  slug?: string | null;
  short_name?: string | null;
}

export interface IntakeReferences {
  states: RefItem[];
  uts: RefItem[];
  categories: RefItem[];
  organisations: RefItem[];
}

export interface DraftTables {
  vacancies: ParsedVacancy[];
  fees: ParsedFee[];
  dates: ParsedDate[];
  eligibility: ParsedEligibility[];
}

export interface DraftPayload {
  /** Fits notificationSchema. */
  notification: Record<string, unknown>;
  tables: DraftTables;
  /** What was matched or couldn't be, for the editor to see. */
  mappingNotes: string[];
}

export function buildDraftPayload(parsed: ParsedNotificationDraft, refs: IntakeReferences): DraftPayload {
  const v = parsed.values;
  const notes: string[] = [];
  const level = (v.jurisdiction_level as string | null) ?? "central";
  const place = v.place as string | null;

  let state_id: string | null = null;
  let ut_id: string | null = null;
  if (level === "state" && place) {
    const s = matchByName(refs.states, place);
    state_id = s?.id ?? null;
    notes.push(s ? `State: matched "${place}" to ${s.name}.` : `State "${place}" wasn't found. Pick it in the editor.`);
  } else if (level === "ut" && place) {
    const u = matchByName(refs.uts, place);
    ut_id = u?.id ?? null;
    notes.push(u ? `UT: matched "${place}" to ${u.name}.` : `UT "${place}" wasn't found. Pick it in the editor.`);
  }

  const categoryRaw = v.job_category as string | null;
  const category = matchByName(refs.categories, categoryRaw);
  if (categoryRaw) notes.push(category ? `Category: matched "${categoryRaw}" to ${category.name}.` : `Category "${categoryRaw}" wasn't found. Pick it in the editor.`);

  const orgRaw = v.source_organisation_name as string | null;
  const org = matchByName(refs.organisations, orgRaw);
  if (orgRaw && org) notes.push(`Conducting body: matched to ${org.name}.`);

  // Left empty when the reply has no title (a short corrigendum reply), so an update never renames the page.
  const title = typeof v.title === "string" && v.title.trim() ? v.title.trim() : null;
  const text = (k: string) => (typeof v[k] === "string" ? (v[k] as string) : null);

  const notification: Record<string, unknown> = {
    title,
    slug: title ? slugify(title).slice(0, 180) : null,
    short_description: text("short_description") ?? "",
    post_name: text("post_name"),
    advertisement_number: text("advertisement_number"),
    source_organisation_name: orgRaw,
    organisation_id: org?.id ?? null,
    jurisdiction_level: level,
    state_id,
    ut_id,
    job_category_id: category?.id ?? null,
    total_vacancies: typeof v.total_vacancies === "number" ? v.total_vacancies : null,
    qualification_summary: text("qualification_summary"),
    age_limit_summary: text("age_limit_summary"),
    age_relaxation_summary: text("age_relaxation_summary"),
    salary_pay_scale: text("salary_pay_scale"),
    job_location: text("job_location"),
    application_mode: text("application_mode") ?? "Online",
    notification_release_date: text("notification_release_date"),
    application_opening_date: text("application_opening_date"),
    application_closing_date: text("application_closing_date"),
    exam_date: text("exam_date"),
    official_notification_pdf_url: text("official_notification_pdf_url"),
    official_recruitment_url: text("official_recruitment_url"),
    official_application_url: text("official_application_url"),
    selection_process_html: listToHtml(parsed.lists.selection),
    how_to_apply_html: listToHtml(parsed.lists.howToApply),
    required_documents_html: listToHtml(parsed.lists.documents),
    full_description_html: "",
    publication_status: "draft",
    lifecycle_status: "application_upcoming",
  };

  return {
    notification,
    tables: { vacancies: parsed.vacancies, fees: parsed.fees, dates: parsed.dates, eligibility: parsed.eligibility },
    mappingNotes: notes,
  };
}

// ---------------------------------------------------------------------------
// Verification checklist
// ---------------------------------------------------------------------------

export interface CheckItem {
  key: string;
  label: string;
  kind: "field" | "table";
}

function hasValue(value: unknown): boolean {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

/**
 * The ticks an editor must give before publishing: every critical field that
 * has a value, and every critical table that has rows. Empty fields need no
 * tick (there's nothing to check), except the PDF, which is required.
 */
export function requiredChecks(notification: Record<string, unknown>, tables: Partial<Record<TableKey, unknown[]>>): CheckItem[] {
  const fields: CheckItem[] = NOTIFICATION_FIELDS.filter((f) => CRITICAL_FIELD_KEYS.includes(f.key) && hasValue(notification[f.key])).map((f) => ({
    key: f.key,
    label: f.label,
    kind: "field" as const,
  }));
  const tableChecks: CheckItem[] = (Object.keys(TABLE_SECTIONS) as TableKey[])
    .filter((k) => TABLE_SECTIONS[k].critical && (tables[k]?.length ?? 0) > 0)
    .map((k) => ({ key: `table:${k}`, label: titleCase(TABLE_SECTIONS[k].title), kind: "table" as const }));
  return [...fields, ...tableChecks];
}

function titleCase(s: string): string {
  return s.charAt(0) + s.slice(1).toLowerCase();
}

export interface VerifyBlockers {
  missingPdf: boolean;
  unticked: CheckItem[];
}

export function verifyBlockers(
  notification: Record<string, unknown>,
  tables: Partial<Record<TableKey, unknown[]>>,
  ticks: Record<string, boolean>
): VerifyBlockers {
  return {
    missingPdf: !hasValue(notification.official_notification_pdf_url),
    unticked: requiredChecks(notification, tables).filter((c) => ticks[c.key] !== true),
  };
}

export function canPublish(blockers: VerifyBlockers): boolean {
  return !blockers.missingPdf && blockers.unticked.length === 0;
}

// ---------------------------------------------------------------------------
// Update from source: old → new
// ---------------------------------------------------------------------------

export interface FieldChange {
  key: string;
  label: string;
  kind: "field" | "table";
  before: string;
  after: string;
  critical: boolean;
}

/** Fields compared on update. Place, category and status come from the editor, not the corrigendum. */
const UPDATABLE_FIELDS = NOTIFICATION_FIELDS.filter((f) => !["place", "job_category", "jurisdiction_level"].includes(f.key));

function show(value: unknown): string {
  return hasValue(value) ? String(value).trim() : "—";
}

function tableSummary(key: TableKey, rows: unknown[]): string {
  if (!rows.length) return "—";
  return rows
    .map((r) => {
      const row = r as Record<string, unknown>;
      if (key === "vacancies") return `${row.post_name} · ${row.category_name}: ${row.vacancy_count ?? "?"}`;
      if (key === "fees") return `${row.applicant_category}: ${row.fee_display_text}`;
      if (key === "dates") return `${row.event_label}: ${row.exact_date ?? "TBA"}`;
      return `${row.post_name ?? "All posts"}: ${row.educational_qualification}`;
    })
    .join("\n");
}

/**
 * What would change if the new reply were applied. Fields the new reply
 * leaves empty are not treated as removals: a corrigendum usually mentions
 * only what changed.
 */
export function diffForUpdate(
  current: Record<string, unknown>,
  currentTables: Partial<Record<TableKey, unknown[]>>,
  incoming: DraftPayload
): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const f of UPDATABLE_FIELDS) {
    const next = incoming.notification[f.key];
    if (!hasValue(next)) continue;
    if (show(current[f.key]) !== show(next)) {
      changes.push({ key: f.key, label: f.label, kind: "field", before: show(current[f.key]), after: show(next), critical: Boolean(f.critical) });
    }
  }
  for (const key of Object.keys(TABLE_SECTIONS) as TableKey[]) {
    const next = incoming.tables[key] as unknown[];
    if (!next.length) continue;
    const before = tableSummary(key, currentTables[key] ?? []);
    const after = tableSummary(key, next);
    if (before !== after) {
      changes.push({ key: `table:${key}`, label: titleCase(TABLE_SECTIONS[key].title), kind: "table", before, after, critical: true });
    }
  }
  return changes;
}

/** One line per accepted change, for the public update history. */
export function describeChanges(changes: FieldChange[]): string {
  return changes
    .map((c) => (c.kind === "table" ? `${c.label} table updated.` : `${c.label}: ${c.before} → ${c.after}`))
    .join("\n");
}

// ---------------------------------------------------------------------------
// Duplicate check
// ---------------------------------------------------------------------------

const STOP = new Set(["recruitment", "notification", "the", "of", "for", "and", "posts", "post", "online", "apply", "form"]);

function titleWords(title: string): Set<string> {
  return new Set(
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, " ")
      .split(" ")
      .filter((w) => w.length > 1 && !STOP.has(w))
  );
}

/** Share of words two titles have in common (0 to 1), ignoring filler like "recruitment". */
export function titleSimilarity(a: string, b: string): number {
  const x = titleWords(a);
  const y = titleWords(b);
  if (!x.size || !y.size) return 0;
  let shared = 0;
  for (const w of x) if (y.has(w)) shared++;
  return shared / Math.max(x.size, y.size);
}

function normaliseAdvt(value: unknown): string {
  return String(value ?? "").toLowerCase().replace(/[^a-z0-9]/g, "");
}

export interface DuplicateCandidate {
  id: string;
  title: string;
  slug: string;
  publication_status: string;
  reason: string;
}

export function findDuplicateCandidates(
  incoming: { title: string; advertisement_number?: string | null; slug?: string },
  existing: Array<{ id: string; title: string; slug: string; publication_status: string; advertisement_number?: string | null }>
): DuplicateCandidate[] {
  const advt = normaliseAdvt(incoming.advertisement_number);
  const out: DuplicateCandidate[] = [];
  for (const n of existing) {
    if (advt.length >= 3 && normaliseAdvt(n.advertisement_number) === advt) {
      out.push({ ...pick(n), reason: "Same advertisement number" });
    } else if (incoming.slug && n.slug === incoming.slug) {
      out.push({ ...pick(n), reason: "Same page address" });
    } else if (titleSimilarity(incoming.title, n.title) >= 0.8) {
      out.push({ ...pick(n), reason: "Very similar title" });
    }
  }
  return out.slice(0, 5);
}

function pick(n: { id: string; title: string; slug: string; publication_status: string }) {
  return { id: n.id, title: n.title, slug: n.slug, publication_status: n.publication_status };
}

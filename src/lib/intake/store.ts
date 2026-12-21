import type { AdminContext } from "@/lib/auth/rbac";
import { calculateLifecycleStatus } from "@/lib/auth/rbac";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, newPreviewUuid, persistPreviewDb } from "@/lib/preview/local-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import type { TableKey } from "@/lib/intake/notification-format";
import {
  canPublish,
  describeChanges,
  findDuplicateCandidates,
  verifyBlockers,
  type DraftPayload,
  type DraftTables,
  type DuplicateCandidate,
  type FieldChange,
  type IntakeReferences,
  type VerifyBlockers,
} from "@/lib/intake/build";

type Row = Record<string, unknown>;

export const INTAKE_STAGES = ["inbox", "drafted", "published", "needs_update", "dropped"] as const;
export type IntakeStage = (typeof INTAKE_STAGES)[number];

async function db() {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  if (!supabase) throw new Error("Supabase not configured");
  return supabase;
}

// ---------------------------------------------------------------------------
// Reference data for matching names in an AI reply
// ---------------------------------------------------------------------------

export async function getIntakeReferences(): Promise<IntakeReferences> {
  const supabase = await db();
  if (!supabase) {
    const p = getPreviewDb();
    const map = (rows: Row[], name = "name") =>
      rows.map((r) => ({ id: String(r.id), name: String(r[name]), slug: (r.slug as string) ?? null, short_name: (r.short_name as string) ?? null }));
    return { states: map(p.states), uts: map(p.union_territories), categories: map(p.job_categories), organisations: map(p.organisations) };
  }
  const [s, u, c, o] = await Promise.all([
    supabase.from("states").select("id, name, slug"),
    supabase.from("union_territories").select("id, name, slug"),
    supabase.from("job_categories").select("id, name, slug"),
    supabase.from("organisations").select("id, name, slug, short_name"),
  ]);
  return { states: s.data ?? [], uts: u.data ?? [], categories: c.data ?? [], organisations: o.data ?? [] };
}

export async function getDuplicateCandidates(notification: Row, excludeId?: string): Promise<DuplicateCandidate[]> {
  const supabase = await db();
  let existing: Row[];
  if (!supabase) {
    existing = getPreviewDb().notifications;
  } else {
    const { data } = await supabase
      .from("notifications")
      .select("id, title, slug, publication_status, advertisement_number")
      .neq("publication_status", "archived")
      .order("created_at", { ascending: false })
      .limit(800);
    existing = data ?? [];
  }
  return findDuplicateCandidates(
    { title: String(notification.title ?? ""), advertisement_number: notification.advertisement_number as string | null, slug: notification.slug as string },
    existing
      .filter((n) => n.id !== excludeId)
      .map((n) => ({
        id: String(n.id),
        title: String(n.title ?? ""),
        slug: String(n.slug ?? ""),
        publication_status: String(n.publication_status ?? ""),
        advertisement_number: (n.advertisement_number as string) ?? null,
      }))
  );
}

// ---------------------------------------------------------------------------
// Notification sub-tables
// ---------------------------------------------------------------------------

/** Rows for the four sub-tables, shaped for the database. */
export function subItemRows(notificationId: string, tables: Partial<DraftTables>) {
  return {
    notification_vacancies: (tables.vacancies ?? []).map((v, i) => ({
      notification_id: notificationId,
      post_name: v.post_name,
      category_name: v.category_name || "Total",
      vacancy_count: v.vacancy_count,
      pay_level: v.pay_level,
      sort_order: i,
    })),
    notification_fees: (tables.fees ?? []).map((f, i) => ({
      notification_id: notificationId,
      applicant_category: f.applicant_category,
      fee_display_text: f.fee_display_text,
      exemption_note: f.exemption_note,
      sort_order: i,
    })),
    notification_dates: (tables.dates ?? []).map((d, i) => ({
      notification_id: notificationId,
      event_type: d.event_type,
      event_label: d.event_label,
      exact_date: d.exact_date,
      date_precision: d.date_precision,
      display_text: d.display_text,
      sort_order: i,
    })),
    notification_eligibility: (tables.eligibility ?? []).map((e, i) => ({
      notification_id: notificationId,
      post_name: e.post_name,
      educational_qualification: e.educational_qualification,
      sort_order: i,
    })),
  };
}

const TABLE_FOR: Record<TableKey, keyof ReturnType<typeof subItemRows>> = {
  vacancies: "notification_vacancies",
  fees: "notification_fees",
  dates: "notification_dates",
  eligibility: "notification_eligibility",
};

/** Preview mode: replace the given sub-tables (only those passed). */
function replaceSubItemsInPreview(notificationId: string, tables: Partial<DraftTables>) {
  const rows = subItemRows(notificationId, tables);
  const p = getPreviewDb();
  for (const t of (Object.keys(tables) as TableKey[]).map((k) => TABLE_FOR[k])) {
    p[t] = [...p[t].filter((r) => r.notification_id !== notificationId), ...rows[t].map((r) => ({ id: newPreviewUuid(), ...r }))];
  }
}

export interface NotificationBundle {
  notification: Row;
  tables: Record<TableKey, Row[]>;
}

export async function loadNotificationBundle(id: string): Promise<NotificationBundle | null> {
  const supabase = await db();
  if (!supabase) {
    const p = getPreviewDb();
    const notification = p.notifications.find((n) => n.id === id);
    if (!notification) return null;
    const of = (rows: Row[]) => rows.filter((r) => r.notification_id === id).sort((a, b) => Number(a.sort_order ?? 0) - Number(b.sort_order ?? 0));
    return {
      notification,
      tables: {
        vacancies: of(p.notification_vacancies),
        fees: of(p.notification_fees),
        dates: of(p.notification_dates),
        eligibility: of(p.notification_eligibility),
      },
    };
  }
  const [n, v, f, d, e] = await Promise.all([
    supabase.from("notifications").select("*").eq("id", id).maybeSingle(),
    supabase.from("notification_vacancies").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_fees").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_dates").select("*").eq("notification_id", id).order("sort_order"),
    supabase.from("notification_eligibility").select("*").eq("notification_id", id).order("sort_order"),
  ]);
  if (!n.data) return null;
  return { notification: n.data, tables: { vacancies: v.data ?? [], fees: f.data ?? [], dates: d.data ?? [], eligibility: e.data ?? [] } };
}

// ---------------------------------------------------------------------------
// Import → draft
// ---------------------------------------------------------------------------

function uniqueSlug(base: string, taken: Set<string>): string {
  if (!taken.has(base)) return base;
  for (let i = 2; i < 100; i++) if (!taken.has(`${base}-${i}`)) return `${base}-${i}`;
  return `${base}-${Date.now().toString(36)}`;
}

export async function createDraftFromPayload(payload: DraftPayload, admin: AdminContext, intakeId?: string | null): Promise<Row> {
  const base = payload.notification;
  const lifecycle = calculateLifecycleStatus({
    openingDate: (base.application_opening_date as string) ?? null,
    closingDate: (base.application_closing_date as string) ?? null,
    examDate: (base.exam_date as string) ?? null,
  });
  const record: Row = {
    ...base,
    lifecycle_status: lifecycle,
    selection_process_html: sanitizeRichHtml(String(base.selection_process_html ?? "")),
    how_to_apply_html: sanitizeRichHtml(String(base.how_to_apply_html ?? "")),
    required_documents_html: sanitizeRichHtml(String(base.required_documents_html ?? "")),
    publication_status: "draft",
    drafted_with_ai: true,
    last_verified_at: null,
  };

  const supabase = await db();
  let created: Row;
  if (!supabase) {
    const p = getPreviewDb();
    const now = new Date().toISOString();
    record.slug = uniqueSlug(String(record.slug), new Set(p.notifications.map((n) => String(n.slug))));
    created = { id: newPreviewUuid(), ...record, created_at: now, updated_at: now };
    p.notifications.unshift(created);
  } else {
    const { data: clash } = await supabase.from("notifications").select("slug").like("slug", `${record.slug}%`);
    record.slug = uniqueSlug(String(record.slug), new Set((clash ?? []).map((r: Row) => String(r.slug))));
    // The draft and all its rows in one transaction (migration 0012).
    const { data: newId, error } = await supabase.rpc("save_notification", {
      p_id: null,
      p_record: { ...record, created_by: admin.id, updated_by: admin.id },
      p_children: payload.tables,
      p_update: null,
    });
    if (error || !newId) throw new Error(error?.message ?? "Couldn't create the draft");
    const { data } = await supabase.from("notifications").select("*").eq("id", newId).single();
    if (!data) throw new Error("Draft saved, but couldn't read it back.");
    created = data;
  }
  if (!supabase) replaceSubItemsInPreview(String(created.id), payload.tables);

  if (intakeId) {
    await updateIntakeCard(intakeId, { stage: "drafted", notification_id: created.id });
  } else {
    await createIntakeCard(
      {
        title: String(created.title),
        stage: "drafted",
        source_url: (created.official_recruitment_url as string) ?? null,
        official_pdf_url: (created.official_notification_pdf_url as string) ?? null,
        jurisdiction_level: (created.jurisdiction_level as string) ?? null,
        state_id: (created.state_id as string) ?? null,
        ut_id: (created.ut_id as string) ?? null,
        job_category_id: (created.job_category_id as string) ?? null,
        closing_date: (created.application_closing_date as string) ?? null,
        notification_id: created.id,
      },
      admin
    );
  }
  if (!supabase) persistPreviewDb();
  return created;
}

// ---------------------------------------------------------------------------
// Verify → publish
// ---------------------------------------------------------------------------

export interface VerifyResult {
  ok: boolean;
  blockers: VerifyBlockers;
  notification?: Row;
}

export async function verifyAndPublish(id: string, ticks: Record<string, boolean>, admin: AdminContext): Promise<VerifyResult> {
  const bundle = await loadNotificationBundle(id);
  if (!bundle) throw new Error("NOT_FOUND");
  // The server recomputes what must be ticked: a page can't skip a check.
  const blockers = verifyBlockers(bundle.notification, bundle.tables, ticks);
  if (!canPublish(blockers)) return { ok: false, blockers };

  const now = new Date().toISOString();
  const checklist = { ticks: Object.keys(ticks).filter((k) => ticks[k]), checked_at: now, checked_by: admin.fullName || admin.email };
  const patch: Row = {
    publication_status: "published",
    published_at: bundle.notification.published_at ?? now,
    last_verified_at: now,
    verified_by_name: admin.fullName || admin.email,
    verification_checklist: checklist,
  };

  const supabase = await db();
  let updated: Row;
  if (!supabase) {
    const p = getPreviewDb();
    const idx = p.notifications.findIndex((n) => n.id === id);
    updated = { ...p.notifications[idx], ...patch, verified_by: admin.id, updated_at: now };
    p.notifications[idx] = updated;
  } else {
    const { data, error } = await supabase
      .from("notifications")
      .update({ ...patch, verified_by: admin.id, updated_by: admin.id })
      .eq("id", id)
      .select()
      .single();
    if (error || !data) throw new Error(error?.message ?? "Couldn't publish");
    updated = data;
  }
  await setStageForNotification(id, "published");
  if (!supabase) persistPreviewDb();
  return { ok: true, blockers, notification: updated };
}

// ---------------------------------------------------------------------------
// Update from source
// ---------------------------------------------------------------------------

export async function applySourceUpdate(params: {
  id: string;
  incoming: DraftPayload;
  changes: FieldChange[];
  accepted: string[];
  reason: string;
  corrigendumUrl: string | null;
  admin: AdminContext;
}): Promise<Row> {
  const { id, incoming, changes, accepted, reason, corrigendumUrl, admin } = params;
  const chosen = changes.filter((c) => accepted.includes(c.key));
  if (!chosen.length) throw new Error("Pick at least one change to apply.");

  const patch: Row = {};
  const tables: Partial<DraftTables> = {};
  for (const c of chosen) {
    if (c.kind === "field") patch[c.key] = incoming.notification[c.key];
    else {
      const key = c.key.replace("table:", "") as TableKey;
      (tables as Record<string, unknown>)[key] = incoming.tables[key];
    }
  }
  if (corrigendumUrl) patch.official_corrigendum_url = corrigendumUrl;

  const now = new Date().toISOString();
  const bundle = await loadNotificationBundle(id);
  if (!bundle) throw new Error("NOT_FOUND");
  const merged = { ...bundle.notification, ...patch };
  patch.lifecycle_status = calculateLifecycleStatus({
    openingDate: (merged.application_opening_date as string) ?? null,
    closingDate: (merged.application_closing_date as string) ?? null,
    examDate: (merged.exam_date as string) ?? null,
  });
  // The editor checked each accepted change against the corrigendum.
  patch.last_verified_at = now;
  patch.verified_by_name = admin.fullName || admin.email;

  const single = chosen.length === 1 && chosen[0].kind === "field" ? chosen[0] : null;
  const history: Row = {
    notification_id: id,
    update_title: chosen.length === 1 ? `${chosen[0].label} updated` : `${chosen.length} details updated`,
    field_changed: single ? single.key : chosen.map((c) => c.key).join(", "),
    previous_value: single ? single.before : null,
    new_value: single ? single.after : describeChanges(chosen),
    reason: reason.trim(),
    source_url: corrigendumUrl || (merged.official_notification_pdf_url as string) || null,
    is_public_correction: true,
  };

  const supabase = await db();
  let updated: Row;
  if (!supabase) {
    const p = getPreviewDb();
    const idx = p.notifications.findIndex((n) => n.id === id);
    updated = { ...p.notifications[idx], ...patch, verified_by: admin.id, updated_at: now };
    p.notifications[idx] = updated;
    p.notification_updates.unshift({ id: newPreviewUuid(), ...history, created_at: now });
  } else {
    // Changed fields, replaced rows and the public history entry in one transaction.
    const { error } = await supabase.rpc("save_notification", {
      p_id: id,
      p_record: { ...patch, verified_by: admin.id, updated_by: admin.id },
      p_children: tables,
      p_update: { ...history, updated_by: admin.id },
    });
    if (error) throw new Error(error.message);
    const { data } = await supabase.from("notifications").select("*").eq("id", id).single();
    if (!data) throw new Error("Updated, but couldn't read it back.");
    updated = data;
  }
  if (!supabase && Object.keys(tables).length) replaceSubItemsInPreview(id, tables);
  await setStageForNotification(id, updated.publication_status === "published" ? "published" : "drafted");
  if (!supabase) persistPreviewDb();
  return updated;
}

// ---------------------------------------------------------------------------
// Intake board
// ---------------------------------------------------------------------------

const CARD_FIELDS = [
  "title",
  "content_type",
  "stage",
  "source_url",
  "official_pdf_url",
  "official_source_id",
  "jurisdiction_level",
  "state_id",
  "ut_id",
  "job_category_id",
  "closing_date",
  "notes",
  "assigned_to",
  "assigned_to_name",
  "notification_id",
] as const;

function pickCard(input: Row): Row {
  const out: Row = {};
  for (const k of CARD_FIELDS) if (k in input) out[k] = input[k] === "" ? null : input[k];
  return out;
}

export async function listIntakeCards(): Promise<Row[]> {
  const supabase = await db();
  if (!supabase) {
    return [...getPreviewDb().content_intake].sort((a, b) => String(b.updated_at).localeCompare(String(a.updated_at)));
  }
  const { data, error } = await supabase.from("content_intake").select("*").order("updated_at", { ascending: false }).limit(500);
  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function createIntakeCard(input: Row, admin: AdminContext): Promise<Row> {
  const card = { stage: "inbox", content_type: "notification", ...pickCard(input), created_by_name: admin.fullName || admin.email };
  const supabase = await db();
  if (!supabase) {
    const now = new Date().toISOString();
    const row = { id: newPreviewUuid(), ...card, created_by: admin.id, created_at: now, updated_at: now };
    getPreviewDb().content_intake.unshift(row);
    persistPreviewDb();
    return row;
  }
  const { data, error } = await supabase.from("content_intake").insert({ ...card, created_by: admin.id }).select().single();
  if (error || !data) throw new Error(error?.message ?? "Couldn't add the card");
  return data;
}

export async function updateIntakeCard(id: string, input: Row): Promise<Row> {
  const patch = pickCard(input);
  if (patch.stage && !INTAKE_STAGES.includes(patch.stage as IntakeStage)) throw new Error("Unknown stage");
  const supabase = await db();
  if (!supabase) {
    const p = getPreviewDb();
    const idx = p.content_intake.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error("NOT_FOUND");
    p.content_intake[idx] = { ...p.content_intake[idx], ...patch, updated_at: new Date().toISOString() };
    persistPreviewDb();
    return p.content_intake[idx];
  }
  const { data, error } = await supabase.from("content_intake").update(patch).eq("id", id).select().single();
  if (error || !data) throw new Error(error?.message ?? "NOT_FOUND");
  return data;
}

export async function deleteIntakeCard(id: string): Promise<void> {
  const supabase = await db();
  if (!supabase) {
    const p = getPreviewDb();
    p.content_intake = p.content_intake.filter((c) => c.id !== id);
    persistPreviewDb();
    return;
  }
  const { error } = await supabase.from("content_intake").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

async function setStageForNotification(notificationId: string, stage: IntakeStage) {
  const supabase = await db();
  if (!supabase) {
    const p = getPreviewDb();
    const now = new Date().toISOString();
    p.content_intake = p.content_intake.map((c) => (c.notification_id === notificationId ? { ...c, stage, updated_at: now } : c));
    return;
  }
  await supabase.from("content_intake").update({ stage }).eq("notification_id", notificationId);
}

// ---------------------------------------------------------------------------
// Official sources checklist
// ---------------------------------------------------------------------------

export async function listSourcesForChecklist(): Promise<Row[]> {
  const supabase = await db();
  const rows: Row[] = !supabase
    ? getPreviewDb().official_sources
    : ((await supabase.from("official_sources").select("*").neq("source_status", "deprecated").order("source_name")).data ?? []);
  // Least recently checked first: those are the ones to look at today.
  return [...rows]
    .filter((s) => s.source_status !== "deprecated")
    .sort((a, b) => String(a.last_checked_at ?? "").localeCompare(String(b.last_checked_at ?? "")));
}

export async function markSourceChecked(id: string, admin: AdminContext): Promise<Row> {
  const now = new Date().toISOString();
  const patch = { last_checked_at: now, last_successful_check_at: now, last_checked_by_name: admin.fullName || admin.email };
  const supabase = await db();
  if (!supabase) {
    const p = getPreviewDb();
    const idx = p.official_sources.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error("NOT_FOUND");
    p.official_sources[idx] = { ...p.official_sources[idx], ...patch, last_checked_by: admin.id };
    persistPreviewDb();
    return p.official_sources[idx];
  }
  const { data, error } = await supabase
    .from("official_sources")
    .update({ ...patch, last_checked_by: admin.id })
    .eq("id", id)
    .select()
    .single();
  if (error || !data) throw new Error(error?.message ?? "NOT_FOUND");
  return data;
}

/** Hosts of the official sources list, so links on those sites aren't flagged as unofficial. */
export async function getOfficialHosts(): Promise<string[]> {
  const rows = await listSourcesForChecklist();
  const hosts = new Set<string>();
  for (const s of rows) {
    for (const u of [s.official_website, s.recruitment_page_url]) {
      try {
        if (u) hosts.add(new URL(String(u)).hostname.replace(/^www\./, ""));
      } catch {
        /* ignore malformed */
      }
    }
  }
  return [...hosts];
}

type LinkedNotification = { slug: string; publication_status: string; last_verified_at: string | null; application_closing_date: string | null; title: string };

export async function getLinkedNotifications(ids: string[]): Promise<Record<string, LinkedNotification>> {
  const out: Record<string, LinkedNotification> = {};
  if (!ids.length) return out;
  const supabase = await db();
  const rows: Row[] = !supabase
    ? getPreviewDb().notifications.filter((n) => ids.includes(String(n.id)))
    : ((await supabase.from("notifications").select("id, title, slug, publication_status, last_verified_at, application_closing_date").in("id", ids)).data ?? []);
  for (const n of rows) {
    out[String(n.id)] = {
      title: String(n.title),
      slug: String(n.slug),
      publication_status: String(n.publication_status),
      last_verified_at: (n.last_verified_at as string) ?? null,
      application_closing_date: (n.application_closing_date as string) ?? null,
    };
  }
  return out;
}

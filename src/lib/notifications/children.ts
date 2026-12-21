/**
 * Child rows of a notification (vacancies, dates, fees, eligibility, documents), cleaned up
 * from whatever the editor or importer sent. Only sets that were sent are returned, so a
 * save replaces exactly those. Used by both preview mode and save_notification() in Postgres.
 */
type Row = Record<string, unknown>;

const text = (v: unknown): string | null => {
  if (v === null || v === undefined) return null;
  const s = String(v).trim();
  return s ? s : null;
};
const int = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : null;
};
const num = (v: unknown): number | null => {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};
const date = (v: unknown): string | null => {
  const s = text(v);
  return s && /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : null;
};

export const CHILD_KEYS = ["vacancies", "dates", "fees", "eligibility", "documents"] as const;
export type ChildKey = (typeof CHILD_KEYS)[number];
export type NotificationChildren = Partial<Record<ChildKey, Row[]>>;

const CLEAN: Record<ChildKey, (r: Row) => Row> = {
  vacancies: (r) => ({
    post_name: text(r.post_name) ?? "",
    category_name: text(r.category_name) ?? "Total",
    vacancy_count: int(r.vacancy_count),
    vacancy_note: text(r.vacancy_note),
    pay_level: text(r.pay_level),
  }),
  dates: (r) => ({
    event_type: text(r.event_type) ?? "other",
    event_label: text(r.event_label) ?? "",
    exact_date: date(r.exact_date),
    date_precision: text(r.date_precision) ?? (date(r.exact_date) ? "exact" : "tba"),
    display_text: text(r.display_text) ?? "To be announced",
  }),
  fees: (r) => ({
    applicant_category: text(r.applicant_category) ?? "General / UR",
    fee_amount_inr: num(r.fee_amount_inr),
    fee_display_text: text(r.fee_display_text) ?? "Refer to official notification",
    exemption_note: text(r.exemption_note),
  }),
  eligibility: (r) => ({
    post_name: text(r.post_name),
    educational_qualification: text(r.educational_qualification) ?? "Refer to official notification",
    official_wording: text(r.official_wording),
    simplified_explanation: text(r.simplified_explanation),
  }),
  documents: (r) => ({
    document_type: text(r.document_type) ?? "official_pdf",
    title: text(r.title) ?? "Official document",
    language_label: text(r.language_label) ?? "English",
    external_url: text(r.external_url),
    media_asset_id: text(r.media_asset_id),
  }),
};

export function normaliseChildren(body: Row): NotificationChildren {
  const out: NotificationChildren = {};
  for (const key of CHILD_KEYS) {
    const list = body[key];
    if (!Array.isArray(list)) continue;
    out[key] = list
      .filter((r): r is Row => Boolean(r) && typeof r === "object")
      .map(CLEAN[key])
      // Blank rows from the editor (nothing typed in) are dropped.
      .filter((r) => (key === "vacancies" ? r.post_name : key === "dates" ? r.event_label : true));
  }
  return out;
}

const TABLE: Record<ChildKey, string> = {
  vacancies: "notification_vacancies",
  dates: "notification_dates",
  fees: "notification_fees",
  eligibility: "notification_eligibility",
  documents: "notification_documents",
};

/** Preview mode: replace the given sets in the local store. */
export function replaceChildrenInPreview(
  db: Record<string, Row[]>,
  notificationId: string,
  children: NotificationChildren,
  newId: () => string
) {
  for (const key of CHILD_KEYS) {
    const rows = children[key];
    if (!rows) continue;
    const table = TABLE[key];
    db[table] = [
      ...(db[table] ?? []).filter((r) => r.notification_id !== notificationId),
      ...rows.map((r, i) => ({ id: newId(), notification_id: notificationId, ...r, sort_order: i })),
    ];
  }
}

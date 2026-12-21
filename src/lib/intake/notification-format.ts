/**
 * The fixed notification format: the AI prompt, the parser for its reply,
 * and the list of fields an editor must check against the official PDF.
 * One definition drives import, verify and "update from source".
 */

export type FieldKind = "text" | "int" | "date" | "url" | "level" | "mode";

export interface FormatField {
  key: string;
  label: string;
  kind: FieldKind;
  required?: boolean;
  /** Must be ticked against the official PDF before publishing. */
  critical?: boolean;
  hint: string;
}

/** In the same order as the public notification page. */
export const NOTIFICATION_FIELDS: FormatField[] = [
  { key: "title", label: "Title", kind: "text", required: true, critical: true, hint: "Full title, e.g. Kerala PSC Lower Division Clerk Recruitment 2026" },
  { key: "post_name", label: "Post name", kind: "text", critical: true, hint: "Name of the post(s)" },
  { key: "advertisement_number", label: "Advertisement number", kind: "text", critical: true, hint: "Category or advertisement number exactly as printed" },
  { key: "source_organisation_name", label: "Conducting body", kind: "text", required: true, hint: "e.g. Kerala Public Service Commission" },
  { key: "jurisdiction_level", label: "Level", kind: "level", required: true, hint: "central, state or ut" },
  { key: "place", label: "State or UT", kind: "text", hint: "Only for state or UT recruitments, e.g. Kerala" },
  { key: "job_category", label: "Job category", kind: "text", hint: "e.g. State PSC, Banking, Railways, SSC, UPSC, Defence, Teaching" },
  { key: "total_vacancies", label: "Total vacancies", kind: "int", critical: true, hint: "A number, or Not mentioned" },
  { key: "qualification_summary", label: "Qualification", kind: "text", critical: true, hint: "One or two lines" },
  { key: "age_limit_summary", label: "Age limit", kind: "text", critical: true, hint: "Include the date age is counted on" },
  { key: "age_relaxation_summary", label: "Age relaxation", kind: "text", critical: true, hint: "By category" },
  { key: "salary_pay_scale", label: "Salary", kind: "text", hint: "Pay scale or level" },
  { key: "job_location", label: "Job location", kind: "text", hint: "e.g. Across Kerala" },
  { key: "application_mode", label: "Application mode", kind: "mode", hint: "Online, Offline, Email, Walk-in or Mixed" },
  { key: "notification_release_date", label: "Notification date", kind: "date", critical: true, hint: "YYYY-MM-DD" },
  { key: "application_opening_date", label: "Application opens", kind: "date", critical: true, hint: "YYYY-MM-DD" },
  { key: "application_closing_date", label: "Last date", kind: "date", critical: true, hint: "YYYY-MM-DD" },
  { key: "exam_date", label: "Exam date", kind: "date", critical: true, hint: "YYYY-MM-DD, or TBA" },
  { key: "official_notification_pdf_url", label: "Official notification PDF", kind: "url", required: true, critical: true, hint: "Direct link to the PDF on the official site" },
  { key: "official_recruitment_url", label: "Official recruitment page", kind: "url", critical: true, hint: "The official page that lists this recruitment" },
  { key: "official_application_url", label: "Apply online link", kind: "url", critical: true, hint: "Official application portal" },
  { key: "short_description", label: "Summary", kind: "text", required: true, hint: "Two plain sentences: who is recruiting, for what, and the last date" },
];

export const TABLE_SECTIONS = {
  vacancies: { title: "VACANCIES", columns: ["Post", "Category", "Count", "Pay level"], critical: true },
  fees: { title: "FEES", columns: ["Category", "Fee", "Note"], critical: true },
  dates: { title: "IMPORTANT DATES", columns: ["Event", "Date", "Note"], critical: true },
  eligibility: { title: "ELIGIBILITY", columns: ["Post", "Qualification"], critical: true },
} as const;

export const LIST_SECTIONS = {
  selection: "SELECTION PROCESS",
  howToApply: "HOW TO APPLY",
  documents: "DOCUMENTS REQUIRED",
} as const;

export type TableKey = keyof typeof TABLE_SECTIONS;
export type ListKey = keyof typeof LIST_SECTIONS;

/** Keys an editor must tick on the verify screen (fields with a value, plus non-empty tables). */
export const CRITICAL_FIELD_KEYS = NOTIFICATION_FIELDS.filter((f) => f.critical).map((f) => f.key);
export const CRITICAL_TABLE_KEYS = (Object.keys(TABLE_SECTIONS) as TableKey[]).filter((k) => TABLE_SECTIONS[k].critical);

// ---------------------------------------------------------------------------
// The prompt editors paste into Claude or Perplexity
// ---------------------------------------------------------------------------

export function buildNotificationPrompt(): string {
  const fieldLines = NOTIFICATION_FIELDS.map((f) => `${f.label}: <${f.hint}>`).join("\n");
  const tableBlocks = (Object.keys(TABLE_SECTIONS) as TableKey[])
    .map((k) => `--- ${TABLE_SECTIONS[k].title} ---\n${TABLE_SECTIONS[k].columns.join(" | ")}\n<one row per line>`)
    .join("\n\n");
  const listBlocks = (Object.keys(LIST_SECTIONS) as ListKey[]).map((k) => `--- ${LIST_SECTIONS[k]} ---\n- <one step per line>`).join("\n\n");

  return `You are helping an editor of an Indian government jobs website. Read the official recruitment notification I attach (PDF or official link) and fill in the template below.

Rules:
- Use ONLY what the official notification says. Do not guess, and do not use news sites or coaching sites.
- If something is not in the notification, write "Not mentioned". If a date is announced as later, write "TBA".
- Dates must be YYYY-MM-DD.
- Links must be the official links printed in or on the notification's own website.
- Keep the labels exactly as written. Reply with the template only, inside one code block, with no other text.

=== NOTIFICATION ===
${fieldLines}

${tableBlocks}

${listBlocks}
=== END ===`;
}

// ---------------------------------------------------------------------------
// Parsing the reply
// ---------------------------------------------------------------------------

export interface ParsedVacancy {
  post_name: string;
  category_name: string;
  vacancy_count: number | null;
  pay_level: string | null;
}
export interface ParsedFee {
  applicant_category: string;
  fee_display_text: string;
  exemption_note: string | null;
}
export interface ParsedDate {
  event_type: string;
  event_label: string;
  exact_date: string | null;
  date_precision: "exact" | "tba";
  display_text: string;
}
export interface ParsedEligibility {
  post_name: string | null;
  educational_qualification: string;
}

export interface ParsedNotificationDraft {
  values: Record<string, string | number | null>;
  vacancies: ParsedVacancy[];
  fees: ParsedFee[];
  dates: ParsedDate[];
  eligibility: ParsedEligibility[];
  lists: Record<ListKey, string[]>;
  /** Must be fixed before a draft can be created. */
  errors: string[];
  /** Worth a look, but don't block the draft. */
  warnings: string[];
}

const EMPTY = /^(not mentioned|not specified|not available|n\/?a|na|-+|—|–|\?|<.*>)$/i;
const TBA = /^(tba|tbd|to be announced|to be notified|will be announced|later)\.?$/i;

function clean(value: string): string {
  return value
    .replace(/\*\*/g, "")
    .replace(/^[`"']+|[`"']+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isEmpty(value: string): boolean {
  return !value || EMPTY.test(value);
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function validDate(y: number, m: number, d: number): string | null {
  if (y < 1990 || y > 2100 || m < 1 || m > 12 || d < 1) return null;
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

/** Accepts YYYY-MM-DD, DD-MM-YYYY, DD/MM/YYYY, DD.MM.YYYY, "12 December 2026", "December 12, 2026". */
export function parseFlexibleDate(raw: string): string | null {
  const v = clean(raw).replace(/(\d)(st|nd|rd|th)\b/gi, "$1");
  let m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(v);
  if (m) return validDate(+m[1], +m[2], +m[3]);
  m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})$/.exec(v);
  if (m) return validDate(+m[3], +m[2], +m[1]);
  m = /^(\d{1,2})\s+([A-Za-z]{3,})\.?,?\s+(\d{4})$/.exec(v);
  if (m) {
    const mi = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase());
    return mi >= 0 ? validDate(+m[3], mi + 1, +m[1]) : null;
  }
  m = /^([A-Za-z]{3,})\.?\s+(\d{1,2}),?\s+(\d{4})$/.exec(v);
  if (m) {
    const mi = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase());
    return mi >= 0 ? validDate(+m[3], mi + 1, +m[2]) : null;
  }
  return null;
}

function normaliseLabel(label: string): string {
  return clean(label).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

const FIELD_BY_LABEL = new Map(NOTIFICATION_FIELDS.map((f) => [normaliseLabel(f.label), f]));
// Common ways an AI rewords a label.
const LABEL_ALIASES: Record<string, string> = {
  "recruitment title": "title",
  "name of post": "post_name",
  "post": "post_name",
  "posts": "post_name",
  "advertisement no": "advertisement_number",
  "category number": "advertisement_number",
  "category no": "advertisement_number",
  "organisation": "source_organisation_name",
  "organization": "source_organisation_name",
  "recruiting body": "source_organisation_name",
  "state": "place",
  "ut": "place",
  "category": "job_category",
  "vacancies": "total_vacancies",
  "educational qualification": "qualification_summary",
  "pay scale": "salary_pay_scale",
  "last date to apply": "application_closing_date",
  "closing date": "application_closing_date",
  "start date": "application_opening_date",
  "official pdf": "official_notification_pdf_url",
  "notification pdf": "official_notification_pdf_url",
  "official website": "official_recruitment_url",
  "apply link": "official_application_url",
  "apply online": "official_application_url",
  "short description": "short_description",
};

function fieldFor(label: string): FormatField | undefined {
  const n = normaliseLabel(label);
  const direct = FIELD_BY_LABEL.get(n);
  if (direct) return direct;
  const alias = LABEL_ALIASES[n];
  return alias ? NOTIFICATION_FIELDS.find((f) => f.key === alias) : undefined;
}

function sectionFor(header: string): { type: "table"; key: TableKey } | { type: "list"; key: ListKey } | null {
  const n = normaliseLabel(header);
  for (const k of Object.keys(TABLE_SECTIONS) as TableKey[]) {
    if (n === normaliseLabel(TABLE_SECTIONS[k].title) || (k === "dates" && n === "dates")) return { type: "table", key: k };
  }
  for (const k of Object.keys(LIST_SECTIONS) as ListKey[]) {
    if (n === normaliseLabel(LIST_SECTIONS[k]) || (k === "documents" && n === "documents")) return { type: "list", key: k };
  }
  return null;
}

/** Event wording → our date event types. */
export function eventTypeFor(label: string): string {
  const l = label.toLowerCase();
  if (/admit|hall ticket|call letter/.test(l)) return "admit_card";
  if (/result|merit list|rank list|shortlist/.test(l)) return "result";
  if (/correction|edit window|modify/.test(l)) return "correction_window";
  if (/fee/.test(l)) return "fee_payment_deadline";
  if (/last date|closing|close/.test(l)) return "application_closing";
  if (/open|start|begin|commence/.test(l)) return "application_opening";
  if (/notification|advertisement|release/.test(l)) return "notification_release";
  if (/exam|test|interview|written|skill/.test(l)) return "examination";
  return "other";
}

const MODES = ["Online", "Offline", "Email", "Walk-in", "Mixed"];

export interface ParseOptions {
  /** Hosts of our official sources; links elsewhere get a warning. */
  officialHosts?: string[];
}

function isOfficialHost(host: string, extra: string[]): boolean {
  const h = host.toLowerCase().replace(/^www\./, "");
  if (/\.(gov\.in|nic\.in|gov)$/.test(h) || h === "gov.in") return true;
  return extra.some((e) => {
    const x = e.toLowerCase().replace(/^www\./, "");
    return h === x || h.endsWith(`.${x}`);
  });
}

export function parseNotificationDraft(text: string, options: ParseOptions = {}): ParsedNotificationDraft {
  const result: ParsedNotificationDraft = {
    values: {},
    vacancies: [],
    fees: [],
    dates: [],
    eligibility: [],
    lists: { selection: [], howToApply: [], documents: [] },
    errors: [],
    warnings: [],
  };
  const officialHosts = options.officialHosts ?? [];

  const lines = (text ?? "").replace(/\r\n/g, "\n").split("\n");
  let section: ReturnType<typeof sectionFor> = null;
  let started = false;
  let headerSkipped = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || /^```/.test(line)) continue;
    if (/^=+\s*notification\s*=+$/i.test(line)) {
      started = true;
      continue;
    }
    if (/^=+\s*end\s*=+$/i.test(line)) break;

    const header = /^(?:-{2,}|#{1,4})\s*([^-#][^]*?)\s*-*$/.exec(line);
    if (header && !line.includes(":") && !line.includes("|")) {
      section = sectionFor(header[1]);
      headerSkipped = false;
      started = true;
      if (!section) result.warnings.push(`Unknown section "${clean(header[1])}" was ignored.`);
      continue;
    }

    if (section?.type === "table") {
      if (!line.includes("|")) continue;
      if (/^\|?\s*:?-{2,}/.test(line)) continue; // markdown separator row
      const cells = line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map(clean);
      const expected = TABLE_SECTIONS[section.key].columns;
      if (!headerSkipped && cells.map(normaliseLabel).join("|") === expected.map(normaliseLabel).join("|")) {
        headerSkipped = true;
        continue;
      }
      headerSkipped = true;
      if (cells.every((c) => isEmpty(c))) continue;
      addTableRow(result, section.key, cells);
      continue;
    }

    if (section?.type === "list") {
      const item = clean(line.replace(/^(?:[-*•]|\d+[.)])\s*/, ""));
      if (item && !isEmpty(item)) result.lists[section.key].push(item);
      continue;
    }

    const kv = /^[-*\s]*([^:]{2,60}):\s*(.*)$/.exec(line);
    if (kv) {
      const field = fieldFor(kv[1]);
      if (!field) {
        if (started) result.warnings.push(`Unknown field "${clean(kv[1])}" was ignored.`);
        continue;
      }
      started = true;
      setField(result, field, clean(kv[2]), officialHosts);
    }
  }

  if (!started) {
    result.errors = ["This doesn't look like our format. Paste the whole reply, from === NOTIFICATION === to === END ===."];
    return result;
  }
  for (const f of NOTIFICATION_FIELDS) {
    if (f.required && (result.values[f.key] === undefined || result.values[f.key] === null)) {
      result.errors.push(`${f.label} is missing.`);
    }
  }
  const level = result.values.jurisdiction_level;
  if ((level === "state" || level === "ut") && !result.values.place) {
    result.errors.push("State or UT is missing for a state or UT recruitment.");
  }
  const open = result.values.application_opening_date as string | null | undefined;
  const close = result.values.application_closing_date as string | null | undefined;
  if (open && close && open > close) result.errors.push("Application opens is after Last date. Check both dates.");
  if (!close) result.warnings.push("No last date. The listing will show the recruitment as upcoming until one is added.");
  if (typeof result.values.total_vacancies === "number" && result.vacancies.length > 0) {
    const sum = result.vacancies.reduce((n, v) => n + (v.vacancy_count ?? 0), 0);
    if (sum > 0 && sum !== result.values.total_vacancies) {
      result.warnings.push(`Vacancy rows add up to ${sum}, but Total vacancies says ${result.values.total_vacancies}.`);
    }
  }
  return result;
}

function setField(result: ParsedNotificationDraft, field: FormatField, raw: string, officialHosts: string[]) {
  if (isEmpty(raw)) {
    result.values[field.key] = null;
    return;
  }
  switch (field.kind) {
    case "text":
      result.values[field.key] = raw.slice(0, field.key === "short_description" ? 600 : 500);
      return;
    case "int": {
      const n = Number(raw.replace(/[,\s]/g, ""));
      if (Number.isInteger(n) && n >= 0) result.values[field.key] = n;
      else {
        result.values[field.key] = null;
        result.warnings.push(`${field.label} "${raw}" isn't a number, so it was left empty.`);
      }
      return;
    }
    case "date": {
      if (TBA.test(raw)) {
        result.values[field.key] = null;
        return;
      }
      const d = parseFlexibleDate(raw);
      result.values[field.key] = d;
      if (!d) result.errors.push(`${field.label} "${raw}" isn't a valid date. Use YYYY-MM-DD.`);
      return;
    }
    case "url": {
      let url: URL | null = null;
      try {
        url = new URL(raw);
      } catch {
        url = null;
      }
      if (!url || !/^https?:$/.test(url.protocol)) {
        result.values[field.key] = null;
        result.errors.push(`${field.label} "${raw}" isn't a full link. It must start with https://`);
        return;
      }
      result.values[field.key] = url.toString();
      if (url.protocol === "http:") result.warnings.push(`${field.label} uses http, not https. Check the official site's own link.`);
      if (!isOfficialHost(url.hostname, officialHosts)) {
        result.warnings.push(`${field.label} is on ${url.hostname}, which isn't a government domain or one of our official sources. Make sure it's the official site.`);
      }
      return;
    }
    case "level": {
      const l = raw.toLowerCase();
      const level = /union territory|^ut\b/.test(l) ? "ut" : /central|centre|national|all india/.test(l) ? "central" : /state/.test(l) ? "state" : null;
      result.values[field.key] = level;
      if (!level) result.errors.push(`Level "${raw}" must be central, state or ut.`);
      return;
    }
    case "mode": {
      const mode = MODES.find((m) => m.toLowerCase() === raw.toLowerCase().replace(/\s+/g, "-").replace("walkin", "walk-in")) ?? null;
      result.values[field.key] = mode ?? "Refer to official notification";
      if (!mode) result.warnings.push(`Application mode "${raw}" was saved as "Refer to official notification".`);
      return;
    }
  }
}

function addTableRow(result: ParsedNotificationDraft, key: TableKey, cells: string[]) {
  const cell = (i: number) => (cells[i] && !isEmpty(cells[i]) ? cells[i] : "");
  if (key === "vacancies") {
    const countRaw = cell(2).replace(/[,\s]/g, "");
    const count = countRaw && Number.isInteger(Number(countRaw)) ? Number(countRaw) : null;
    if (cell(2) && count === null) result.warnings.push(`Vacancy count "${cell(2)}" isn't a number; the row was kept without a count.`);
    result.vacancies.push({ post_name: cell(0) || "Post", category_name: cell(1) || "Total", vacancy_count: count, pay_level: cell(3) || null });
  } else if (key === "fees") {
    result.fees.push({ applicant_category: cell(0) || "All candidates", fee_display_text: cell(1) || "Refer to official notification", exemption_note: cell(2) || null });
  } else if (key === "dates") {
    const label = cell(0) || "Important date";
    const raw = cell(1);
    const tba = !raw || TBA.test(raw);
    const exact = tba ? null : parseFlexibleDate(raw);
    if (!tba && !exact) result.errors.push(`Date "${raw}" for "${label}" isn't a valid date. Use YYYY-MM-DD or TBA.`);
    result.dates.push({
      event_type: eventTypeFor(label),
      event_label: label,
      exact_date: exact,
      date_precision: exact ? "exact" : "tba",
      display_text: [exact ?? "To be announced", cell(2)].filter(Boolean).join(" · "),
    });
  } else if (key === "eligibility") {
    if (cell(1)) result.eligibility.push({ post_name: cell(0) || null, educational_qualification: cell(1) });
  }
}

// ---------------------------------------------------------------------------
// Helpers for building pages
// ---------------------------------------------------------------------------

export function escapeHtml(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

export function listToHtml(items: string[]): string {
  if (items.length === 0) return "";
  return `<ol>${items.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ol>`;
}

/** Case- and punctuation-insensitive match against names, short names and slugs. */
export function matchByName<T extends { id: string; name: string; slug?: string | null; short_name?: string | null }>(
  items: T[],
  raw: string | null | undefined
): T | null {
  if (!raw) return null;
  const n = normaliseLabel(raw);
  if (!n) return null;
  return (
    items.find((i) => normaliseLabel(i.name) === n) ??
    items.find((i) => (i.short_name ? normaliseLabel(i.short_name) === n : false)) ??
    items.find((i) => (i.slug ? normaliseLabel(i.slug) === n : false)) ??
    (n.length >= 4 ? items.find((i) => containsWords(normaliseLabel(i.name), n) || containsWords(n, normaliseLabel(i.name))) : undefined) ??
    null
  );
}

/** Whole-word containment: "govt of kerala" contains "kerala", "keralam pradesh" does not. */
function containsWords(haystack: string, needle: string): boolean {
  return needle.length > 0 && ` ${haystack} `.includes(` ${needle} `);
}

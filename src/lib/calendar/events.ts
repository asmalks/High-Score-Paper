/**
 * Exam calendar: pure helpers shared by the page, the data layer and the
 * .ics download. No I/O here, so everything is unit-tested.
 */

export type CalendarEventKind =
  | "notification_release"
  | "application_opening"
  | "application_closing"
  | "admit_card"
  | "examination"
  | "result"
  | "other";

/** The filter groups people actually think in. */
export type CalendarTypeFilter = "apply" | "exam" | "result";
export type CalendarScope = "central" | "state" | "ut";

export const KIND_LABEL: Record<CalendarEventKind, string> = {
  notification_release: "Notification out",
  application_opening: "Applications open",
  application_closing: "Last date to apply",
  admit_card: "Admit card",
  examination: "Exam",
  result: "Result",
  other: "Important date",
};

export const KIND_GROUP: Record<CalendarEventKind, CalendarTypeFilter | null> = {
  notification_release: "apply",
  application_opening: "apply",
  application_closing: "apply",
  admit_card: "exam",
  examination: "exam",
  result: "result",
  other: null,
};

export interface CalendarEvent {
  /** Stable key: `n.<notificationId>.<kind>` or `c.<calendarEventId>`. */
  key: string;
  kind: CalendarEventKind;
  title: string;
  /** YYYY-MM-DD (IST calendar day). */
  date: string;
  /** Inclusive last day for multi-day events (exam spread over days). */
  endDate: string | null;
  tentative: boolean;
  level: CalendarScope;
  stateSlug: string | null;
  stateName: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  /** Where the event links to on our site, if anywhere. */
  href: string | null;
  sourceName: string | null;
  sourceUrl: string | null;
  note: string | null;
}

export interface CalendarFilters {
  scope?: CalendarScope;
  state?: string;
  category?: string;
  type?: CalendarTypeFilter;
}

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function isIsoDate(value: unknown): value is string {
  return typeof value === "string" && ISO_DATE.test(value.slice(0, 10));
}

/** Reads `?month=YYYY-MM`; falls back to the month containing `today`. */
export function parseMonth(raw: string | undefined, today: string): { year: number; month: number } {
  const match = raw ? MONTH.exec(raw) : null;
  if (match) {
    const year = Number(match[1]);
    if (year >= 2000 && year <= 2100) return { year, month: Number(match[2]) };
  }
  return { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
}

export function monthKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function monthRange(year: number, month: number): { start: string; end: string } {
  const key = monthKey(year, month);
  return { start: `${key}-01`, end: `${key}-${String(daysInMonth(year, month)).padStart(2, "0")}` };
}

export function formatMonthLabel(year: number, month: number): string {
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatDayLabel(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
}

/**
 * Month grid, Monday first. Each cell is a date string, or null for the
 * padding before the 1st and after the last day.
 */
export function buildMonthGrid(year: number, month: number): Array<Array<string | null>> {
  const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay(); // 0 = Sunday
  const lead = (first + 6) % 7;
  const total = daysInMonth(year, month);
  const cells: Array<string | null> = Array.from({ length: lead }, () => null);
  for (let day = 1; day <= total; day++) {
    cells.push(`${monthKey(year, month)}-${String(day).padStart(2, "0")}`);
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: Array<Array<string | null>> = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** True when the event falls on (or spans) any day of [start, end]. */
export function overlapsRange(event: Pick<CalendarEvent, "date" | "endDate">, start: string, end: string): boolean {
  const last = event.endDate ?? event.date;
  return event.date <= end && last >= start;
}

/** Days of the event that fall inside [start, end], for placing it in the grid. */
export function eventDaysInRange(event: Pick<CalendarEvent, "date" | "endDate">, start: string, end: string): string[] {
  const days: string[] = [];
  const from = event.date > start ? event.date : start;
  const last = event.endDate ?? event.date;
  const to = last < end ? last : end;
  for (let d = new Date(`${from}T00:00:00Z`); ; d.setUTCDate(d.getUTCDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    if (iso > to) break;
    days.push(iso);
    if (days.length > 62) break;
  }
  return days;
}

export function matchesFilters(event: CalendarEvent, filters: CalendarFilters): boolean {
  if (filters.state) {
    if (event.level === "central") return false;
    if (event.stateSlug !== filters.state) return false;
  } else if (filters.scope && event.level !== filters.scope) {
    return false;
  }
  if (filters.category && event.categorySlug !== filters.category) return false;
  if (filters.type && KIND_GROUP[event.kind] !== filters.type) return false;
  return true;
}

export function sortEvents(events: CalendarEvent[]): CalendarEvent[] {
  const order: CalendarEventKind[] = [
    "application_closing",
    "examination",
    "admit_card",
    "result",
    "application_opening",
    "notification_release",
    "other",
  ];
  return [...events].sort(
    (a, b) => a.date.localeCompare(b.date) || order.indexOf(a.kind) - order.indexOf(b.kind) || a.title.localeCompare(b.title)
  );
}

export interface NotificationDateSource {
  id: string;
  title: string;
  slug: string;
  jurisdiction_level: string;
  lifecycle_status?: string | null;
  notification_release_date?: string | null;
  application_opening_date?: string | null;
  application_closing_date?: string | null;
  exam_date?: string | null;
  state?: { slug: string; name: string } | null;
  ut?: { slug: string; name: string } | null;
  category?: { slug: string; name: string } | null;
  source_organisation_name?: string | null;
  official_notification_pdf_url?: string | null;
  extraDates?: Array<{ event_type: string; exact_date: string | null; date_precision?: string | null; event_label?: string | null }>;
}

const EXTRA_KINDS = new Set<CalendarEventKind>(["admit_card", "examination", "result"]);

/** Turns one notification's dates into calendar events (one per kind and day). */
export function notificationToEvents(n: NotificationDateSource): CalendarEvent[] {
  if (n.lifecycle_status === "cancelled") return [];
  const level = (["central", "state", "ut"].includes(n.jurisdiction_level) ? n.jurisdiction_level : "central") as CalendarScope;
  const region = level === "ut" ? n.ut : level === "state" ? n.state : null;
  const base = {
    title: n.title,
    endDate: null,
    level,
    stateSlug: region?.slug ?? null,
    stateName: region?.name ?? null,
    categorySlug: n.category?.slug ?? null,
    categoryName: n.category?.name ?? null,
    href: `/notifications/${n.slug}`,
    sourceName: n.source_organisation_name ?? null,
    sourceUrl: n.official_notification_pdf_url ?? null,
    note: null,
  };

  const seen = new Set<string>();
  const events: CalendarEvent[] = [];
  const push = (kind: CalendarEventKind, date: string | null | undefined, tentative = false, note: string | null = null) => {
    if (!isIsoDate(date)) return;
    const day = date.slice(0, 10);
    const id = `${kind}.${day}`;
    if (seen.has(id)) return;
    seen.add(id);
    events.push({ ...base, key: `n.${n.id}.${id}`, kind, date: day, tentative, note });
  };

  push("notification_release", n.notification_release_date);
  push("application_opening", n.application_opening_date);
  push("application_closing", n.application_closing_date);
  push("examination", n.exam_date);
  for (const extra of n.extraDates ?? []) {
    const kind = extra.event_type as CalendarEventKind;
    if (!EXTRA_KINDS.has(kind)) continue;
    if (extra.date_precision === "tba") continue;
    push(kind, extra.exact_date, extra.date_precision === "approximate", extra.event_label ?? null);
  }
  return events;
}

export interface CalendarEntrySource {
  id: string;
  title: string;
  event_type: string;
  event_date: string;
  end_date?: string | null;
  date_precision?: string | null;
  jurisdiction_level: string;
  state?: { slug: string; name: string } | null;
  ut?: { slug: string; name: string } | null;
  category?: { slug: string; name: string } | null;
  exam?: { slug: string } | null;
  notification?: { slug: string } | null;
  source_name?: string | null;
  source_url?: string | null;
  note?: string | null;
}

export function calendarEntryToEvent(c: CalendarEntrySource): CalendarEvent | null {
  if (!isIsoDate(c.event_date)) return null;
  const kind = (c.event_type in KIND_LABEL ? c.event_type : "other") as CalendarEventKind;
  const level = (["central", "state", "ut"].includes(c.jurisdiction_level) ? c.jurisdiction_level : "central") as CalendarScope;
  const region = level === "ut" ? c.ut : level === "state" ? c.state : null;
  const date = c.event_date.slice(0, 10);
  const endDate = isIsoDate(c.end_date) && c.end_date.slice(0, 10) > date ? c.end_date.slice(0, 10) : null;
  return {
    key: `c.${c.id}`,
    kind,
    title: c.title,
    date,
    endDate,
    tentative: c.date_precision === "tentative",
    level,
    stateSlug: region?.slug ?? null,
    stateName: region?.name ?? null,
    categorySlug: c.category?.slug ?? null,
    categoryName: c.category?.name ?? null,
    href: c.notification?.slug ? `/notifications/${c.notification.slug}` : c.exam?.slug ? `/exams/${c.exam.slug}` : null,
    sourceName: c.source_name ?? null,
    sourceUrl: c.source_url ?? null,
    note: c.note ?? null,
  };
}

// ---------------------------------------------------------------------------
// Add to calendar
// ---------------------------------------------------------------------------

function compact(date: string): string {
  return date.replace(/-/g, "");
}

function dayAfter(date: string): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function eventHeadline(event: Pick<CalendarEvent, "kind" | "title">): string {
  return `${KIND_LABEL[event.kind]}: ${event.title}`;
}

export function googleCalendarUrl(event: CalendarEvent, siteUrl: string): string {
  const details = [
    event.tentative ? "Tentative date. Check the official notice." : null,
    event.note,
    event.href ? `Details: ${siteUrl}${event.href}` : null,
    event.sourceUrl ? `Official source: ${event.sourceUrl}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: eventHeadline(event),
    dates: `${compact(event.date)}/${compact(dayAfter(event.endDate ?? event.date))}`,
    details,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/** Escapes text per RFC 5545 (backslash, semicolon, comma, newline). */
export function escapeIcsText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Folds lines longer than 75 octets, as RFC 5545 requires. */
function foldLine(line: string): string {
  const parts: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    parts.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  parts.push(rest);
  return parts.join("\r\n");
}

export function buildIcs(event: CalendarEvent, siteUrl: string, now: Date = new Date()): string {
  const host = siteUrl.replace(/^https?:\/\//, "").replace(/\/.*$/, "") || "highscorepaper.com";
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const description = [
    event.tentative ? "Tentative date. Check the official notice." : null,
    event.note,
    event.href ? `Details: ${siteUrl}${event.href}` : null,
    event.sourceUrl ? `Official source: ${event.sourceUrl}` : null,
  ]
    .filter(Boolean)
    .join("\n");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//High Score Paper//Exam Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${event.key}@${host}`,
    `DTSTAMP:${stamp}`,
    `DTSTART;VALUE=DATE:${compact(event.date)}`,
    `DTEND;VALUE=DATE:${compact(dayAfter(event.endDate ?? event.date))}`,
    `SUMMARY:${escapeIcsText(eventHeadline(event))}`,
    description ? `DESCRIPTION:${escapeIcsText(description)}` : null,
    event.href ? `URL:${siteUrl}${event.href}` : null,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escapeIcsText(eventHeadline(event))}`,
    "TRIGGER:-P1D",
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].filter((l): l is string => l !== null);
  return lines.map(foldLine).join("\r\n") + "\r\n";
}

/**
 * Read-time recruitment status helpers.
 *
 * The stored `lifecycle_status` is only recalculated when an editor saves a
 * notification, so on its own it goes stale as dates pass. These helpers derive
 * the live status from the stored dates at render time. Manually set terminal
 * statuses (admit card, result, cancelled) are always respected.
 */

export type LiveStatus =
  | "application_upcoming"
  | "application_open"
  | "application_closed"
  | "exam_scheduled"
  | "admit_card_released"
  | "result_published"
  | "cancelled";

const MANUAL_STATUSES = new Set(["admit_card_released", "result_published", "cancelled"]);
const ISO_DATE = /^\d{4}-\d{2}-\d{2}/;

/** Today's date (YYYY-MM-DD) in India Standard Time, where all recruitment deadlines are set. */
export function todayInIndia(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

function isoOrNull(value: unknown): string | null {
  return typeof value === "string" && ISO_DATE.test(value) ? value.slice(0, 10) : null;
}

export interface StatusDateFields {
  lifecycle_status?: string | null;
  application_opening_date?: string | null;
  application_closing_date?: string | null;
  exam_date?: string | null;
}

export function getLiveStatus(n: StatusDateFields, today: string = todayInIndia()): string {
  const stored = n.lifecycle_status ?? "application_upcoming";
  if (MANUAL_STATUSES.has(stored)) return stored;

  const opening = isoOrNull(n.application_opening_date);
  const closing = isoOrNull(n.application_closing_date);
  const exam = isoOrNull(n.exam_date);

  if (closing && today > closing) {
    return exam && today <= exam ? "exam_scheduled" : "application_closed";
  }
  if (opening && today < opening) return "application_upcoming";
  if (closing && today <= closing) return "application_open";
  return stored;
}

/** Whole days from today until the given date; negative once it has passed. Null when not an exact date. */
export function daysUntil(date: string | null | undefined, today: string = todayInIndia()): number | null {
  const iso = isoOrNull(date);
  if (!iso) return null;
  const ms = Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`);
  return Math.round(ms / 86_400_000);
}

/** "19 Dec 2026" for ISO dates; any other text (e.g. "To be announced") is returned as entered. */
export function formatDisplayDate(date: string | null | undefined): string | null {
  if (!date || !String(date).trim()) return null;
  const iso = isoOrNull(date);
  if (!iso) return String(date);
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}

export type DeadlineTone = "urgent" | "soon" | "normal" | "closed" | "none";

export interface DeadlineInfo {
  tone: DeadlineTone;
  /** Short label such as "3 days left", "Closes today", "Closed". Null when there is nothing to say. */
  label: string | null;
  days: number | null;
}

export function getDeadlineInfo(n: StatusDateFields, today: string = todayInIndia()): DeadlineInfo {
  const status = getLiveStatus(n, today);
  const days = daysUntil(n.application_closing_date, today);

  if (status === "application_upcoming") {
    const opensIn = daysUntil(n.application_opening_date, today);
    return {
      tone: "none",
      label: opensIn !== null && opensIn > 0 ? `Opens in ${opensIn} day${opensIn === 1 ? "" : "s"}` : null,
      days,
    };
  }
  if (status !== "application_open" || days === null) {
    return { tone: days !== null && days < 0 ? "closed" : "none", label: days !== null && days < 0 ? "Closed" : null, days };
  }
  if (days === 0) return { tone: "urgent", label: "Closes today", days };
  const label = `${days} day${days === 1 ? "" : "s"} left`;
  if (days <= 3) return { tone: "urgent", label, days };
  if (days <= 7) return { tone: "soon", label, days };
  return { tone: "normal", label, days };
}

export const DEADLINE_TONE_CLASS: Record<DeadlineTone, string> = {
  urgent: "bg-red-50 text-red-700 border-red-200/80",
  soon: "bg-amber-50 text-amber-800 border-amber-200/80",
  normal: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  closed: "bg-slate-100 text-slate-600 border-slate-200/80",
  none: "bg-slate-100 text-slate-600 border-slate-200/80",
};

/** How long a notification is flagged "New" or "Updated" after the change. */
export const FRESHNESS_WINDOW_HOURS = 72;

export type Freshness = "new" | "updated" | null;

/**
 * "new" when first published within the window, "updated" when edited within the window
 * after publication (edits within an hour of publishing don't count), otherwise null.
 */
export function getFreshness(
  publishedAt: string | null | undefined,
  updatedAt: string | null | undefined,
  now: Date = new Date()
): Freshness {
  const windowMs = FRESHNESS_WINDOW_HOURS * 3_600_000;
  const pub = publishedAt ? Date.parse(publishedAt) : NaN;
  const upd = updatedAt ? Date.parse(updatedAt) : NaN;
  if (!Number.isNaN(pub) && now.getTime() - pub <= windowMs && now.getTime() >= pub) return "new";
  if (
    !Number.isNaN(upd) &&
    now.getTime() - upd <= windowMs &&
    now.getTime() >= upd &&
    (Number.isNaN(pub) || upd - pub > 3_600_000)
  ) {
    return "updated";
  }
  return null;
}

/** "Updated today", "Updated yesterday", "Updated 3 days ago", or "Updated 6 Dec 2026" (dates in India time). */
export function formatUpdatedLabel(updatedAt: string | null | undefined, now: Date = new Date()): string | null {
  if (!updatedAt) return null;
  const ts = Date.parse(updatedAt);
  if (Number.isNaN(ts)) return null;
  const day = todayInIndia(new Date(ts));
  const diff = daysUntil(todayInIndia(now), day);
  if (diff === null || diff < 0) return `Updated ${formatDisplayDate(day)}`;
  if (diff === 0) return "Updated today";
  if (diff === 1) return "Updated yesterday";
  if (diff < 7) return `Updated ${diff} days ago`;
  return `Updated ${formatDisplayDate(day)}`;
}

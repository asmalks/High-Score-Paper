import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import {
  calendarEntryToEvent,
  notificationToEvents,
  overlapsRange,
  sortEvents,
  type CalendarEvent,
  type NotificationDateSource,
  type CalendarEntrySource,
} from "@/lib/calendar/events";

type Named = { slug: string; name: string } | null;

function one<T>(val: T | T[] | null | undefined): T | null {
  if (!val) return null;
  return Array.isArray(val) ? (val[0] ?? null) : val;
}

const NOTIFICATION_DATE_COLUMNS = [
  "notification_release_date",
  "application_opening_date",
  "application_closing_date",
  "exam_date",
] as const;

/**
 * Every calendar event that touches [start, end]: dates from published
 * notifications plus published entries from official annual calendars.
 * Filtering by scope, state, category and type happens in the caller with
 * `matchesFilters`, because one month is a small set.
 */
export async function getCalendarEvents(start: string, end: string): Promise<CalendarEvent[]> {
  const supabase = createSupabasePublicClient();

  if (!supabase) {
    const db = getPreviewDb();
    const byId = <T extends Record<string, unknown>>(rows: T[], id: unknown) => rows.find((r) => r.id === id) ?? null;
    const named = (row: Record<string, unknown> | null): Named =>
      row ? { slug: String(row.slug), name: String(row.name) } : null;

    const fromNotifications = db.notifications
      .filter((n) => n.publication_status === "published" && !n.archived_at)
      .flatMap((n) =>
        notificationToEvents({
          ...(n as unknown as NotificationDateSource),
          state: named(byId(db.states, n.state_id)),
          ut: named(byId(db.union_territories, n.ut_id)),
          category: named(byId(db.job_categories, n.job_category_id)),
          extraDates: db.notification_dates.filter((d) => d.notification_id === n.id) as NotificationDateSource["extraDates"],
        })
      );

    const fromCalendar = (db.calendar_events ?? [])
      .filter((c) => c.publication_status === "published")
      .map((c) =>
        calendarEntryToEvent({
          ...(c as unknown as CalendarEntrySource),
          state: named(byId(db.states, c.state_id)),
          ut: named(byId(db.union_territories, c.ut_id)),
          category: named(byId(db.job_categories, c.job_category_id)),
          exam: (() => {
            const exam = byId(db.exams, c.exam_id);
            return exam && exam.publication_status === "published" ? { slug: String(exam.slug) } : null;
          })(),
          notification: (() => {
            const n = byId(db.notifications, c.notification_id);
            return n && n.publication_status === "published" ? { slug: String(n.slug) } : null;
          })(),
        })
      )
      .filter((e): e is CalendarEvent => e !== null);

    return sortEvents([...fromNotifications, ...fromCalendar].filter((e) => overlapsRange(e, start, end)));
  }

  const inWindow = NOTIFICATION_DATE_COLUMNS.map((col) => `and(${col}.gte.${start},${col}.lte.${end})`).join(",");

  const [notificationsRes, extraDatesRes, calendarRes] = await Promise.all([
    supabase
      .from("notifications")
      .select(
        `id, title, slug, jurisdiction_level, lifecycle_status,
         notification_release_date, application_opening_date, application_closing_date, exam_date,
         source_organisation_name, official_notification_pdf_url,
         states(slug, name), union_territories(slug, name), job_categories(slug, name)`
      )
      .eq("publication_status", "published")
      .is("archived_at", null)
      .or(inWindow)
      .limit(500),
    supabase
      .from("notification_dates")
      .select(
        `event_type, exact_date, date_precision, event_label,
         notifications!inner(id, title, slug, jurisdiction_level, lifecycle_status, publication_status, archived_at,
           source_organisation_name, official_notification_pdf_url,
           states(slug, name), union_territories(slug, name), job_categories(slug, name))`
      )
      .in("event_type", ["admit_card", "examination", "result"])
      .gte("exact_date", start)
      .lte("exact_date", end)
      .eq("notifications.publication_status", "published")
      .is("notifications.archived_at", null)
      .limit(500),
    supabase
      .from("calendar_events")
      .select(
        `id, title, event_type, event_date, end_date, date_precision, jurisdiction_level,
         source_name, source_url, note,
         states(slug, name), union_territories(slug, name), job_categories(slug, name),
         exams(slug, publication_status), notifications(slug, publication_status)`
      )
      .eq("publication_status", "published")
      .lte("event_date", end)
      .or(`end_date.gte.${start},and(end_date.is.null,event_date.gte.${start})`)
      .limit(500),
  ]);

  type Joined = Record<string, unknown> & {
    states?: Named | Named[];
    union_territories?: Named | Named[];
    job_categories?: Named | Named[];
  };
  const regions = (row: Joined) => ({
    state: one(row.states),
    ut: one(row.union_territories),
    category: one(row.job_categories),
  });

  const events: CalendarEvent[] = [];

  for (const n of (notificationsRes.data ?? []) as Joined[]) {
    events.push(...notificationToEvents({ ...(n as unknown as NotificationDateSource), ...regions(n) }));
  }

  for (const row of (extraDatesRes.data ?? []) as Array<Record<string, unknown>>) {
    const n = one(row.notifications as Joined | Joined[]);
    if (!n) continue;
    events.push(
      ...notificationToEvents({
        ...(n as unknown as NotificationDateSource),
        ...regions(n),
        extraDates: [row as NonNullable<NotificationDateSource["extraDates"]>[number]],
      }).filter((e) => e.kind === row.event_type)
    );
  }

  for (const c of (calendarRes.data ?? []) as Joined[]) {
    const exam = one(c.exams as { slug: string; publication_status: string } | null);
    const notification = one(c.notifications as { slug: string; publication_status: string } | null);
    const event = calendarEntryToEvent({
      ...(c as unknown as CalendarEntrySource),
      ...regions(c),
      exam: exam?.publication_status === "published" ? { slug: exam.slug } : null,
      notification: notification?.publication_status === "published" ? { slug: notification.slug } : null,
    });
    if (event) events.push(event);
  }

  const unique = new Map(events.map((e) => [e.key, e]));
  return sortEvents([...unique.values()].filter((e) => overlapsRange(e, start, end)));
}

/** One event by its key, for the .ics download. */
export async function getCalendarEventByKey(key: string): Promise<CalendarEvent | null> {
  const match = /^(n\.([0-9a-f-]{36})\.([a-z_]+)\.(\d{4}-\d{2}-\d{2})|c\.([0-9a-f-]{36}))$/.exec(key);
  if (!match) return null;
  const date = match[4] ?? null;

  // Loading just the event's own day keeps this a cheap lookup.
  if (date) {
    const events = await getCalendarEvents(date, date);
    return events.find((e) => e.key === key) ?? null;
  }

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    const row = (getPreviewDb().calendar_events ?? []).find((c) => c.id === match[5] && c.publication_status === "published");
    if (!row) return null;
    const day = String(row.event_date).slice(0, 10);
    const events = await getCalendarEvents(day, day);
    return events.find((e) => e.key === key) ?? null;
  }
  const { data } = await supabase
    .from("calendar_events")
    .select("event_date")
    .eq("id", match[5])
    .eq("publication_status", "published")
    .maybeSingle();
  if (!data?.event_date) return null;
  const day = String(data.event_date).slice(0, 10);
  const events = await getCalendarEvents(day, day);
  return events.find((e) => e.key === key) ?? null;
}

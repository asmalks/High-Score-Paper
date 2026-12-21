import Link from "next/link";
import { CalendarPlus, ChevronLeft, ChevronRight, Download, ExternalLink, Info } from "lucide-react";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { CalendarFilters } from "@/components/public/CalendarFilters";
import { getCalendarEvents } from "@/lib/data/calendar";
import { getAllStatesAndUts, getJobTaxonomies } from "@/lib/data/public-queries";
import { todayInIndia } from "@/lib/notifications/status";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { publicEnv } from "@/lib/env";
import {
  KIND_LABEL,
  buildMonthGrid,
  eventDaysInRange,
  formatDayLabel,
  formatMonthLabel,
  googleCalendarUrl,
  matchesFilters,
  monthKey,
  monthRange,
  parseMonth,
  shiftMonth,
  type CalendarEvent,
  type CalendarEventKind,
  type CalendarFilters as Filters,
  type CalendarScope,
  type CalendarTypeFilter,
} from "@/lib/calendar/events";

export const revalidate = 300;

const BASE_PATH = "/exam-calendar";
const SLUG = /^[a-z0-9-]{1,80}$/;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function readParams(raw: Record<string, string | string[] | undefined>) {
  const scope = first(raw.scope);
  const type = first(raw.type);
  const state = first(raw.state);
  const category = first(raw.category);
  const month = first(raw.month);
  return {
    month: month && /^\d{4}-\d{2}$/.test(month) ? month : undefined,
    scope: scope === "central" || scope === "state" || scope === "ut" ? (scope as CalendarScope) : undefined,
    state: state && SLUG.test(state) ? state : undefined,
    category: category && SLUG.test(category) ? category : undefined,
    type: type === "apply" || type === "exam" || type === "result" ? (type as CalendarTypeFilter) : undefined,
  };
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const params = readParams(await searchParams);
  const filtered = Boolean(params.scope || params.state || params.category || params.type || params.month);
  return buildPageMetadata({
    title: "Government Exam Calendar: Application, Exam and Result Dates",
    description:
      "Month-by-month calendar of government exam dates across India: applications opening, last dates, exams, admit cards and results. Filter by central or your state and add any date to your calendar.",
    path: BASE_PATH,
    noIndex: filtered,
  });
}

const TONE: Record<CalendarEventKind, { chip: string; dot: string }> = {
  application_opening: { chip: "bg-[#ecfdf5] text-[#047857] border-emerald-200", dot: "bg-emerald-500" },
  notification_release: { chip: "bg-[#ecfdf5] text-[#047857] border-emerald-200", dot: "bg-emerald-500" },
  application_closing: { chip: "bg-rose-50 text-rose-700 border-rose-200", dot: "bg-rose-500" },
  admit_card: { chip: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500" },
  examination: { chip: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500" },
  result: { chip: "bg-amber-50 text-amber-800 border-amber-200", dot: "bg-amber-500" },
  other: { chip: "bg-slate-50 text-slate-700 border-slate-200", dot: "bg-slate-400" },
};

const TYPE_TABS: Array<{ value: CalendarTypeFilter | undefined; label: string }> = [
  { value: undefined, label: "All dates" },
  { value: "apply", label: "Applications" },
  { value: "exam", label: "Exams & admit cards" },
  { value: "result", label: "Results" },
];

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export default async function ExamCalendarPage({ searchParams }: { searchParams: SearchParams }) {
  const params = readParams(await searchParams);
  const today = todayInIndia();
  const { year, month } = parseMonth(params.month, today);
  const { start, end } = monthRange(year, month);
  const currentKey = monthKey(year, month);
  const isThisMonth = currentKey === today.slice(0, 7);

  const filters: Filters = { scope: params.scope, state: params.state, category: params.category, type: params.type };

  const [allEvents, places, taxonomies] = await Promise.all([
    getCalendarEvents(start, end),
    getAllStatesAndUts(),
    getJobTaxonomies(),
  ]);
  const events = allEvents.filter((e) => matchesFilters(e, filters));

  // Day → events, with multi-day events placed on each of their days.
  const byDay = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    for (const day of eventDaysInRange(event, start, end)) {
      byDay.set(day, [...(byDay.get(day) ?? []), event]);
    }
  }
  // The list shows each event once, on its first day in this month.
  const listDays = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const day = event.date < start ? start : event.date;
    listDays.set(day, [...(listDays.get(day) ?? []), event]);
  }
  const orderedDays = [...listDays.keys()].sort();
  const upcomingDays = isThisMonth ? orderedDays.filter((d) => d >= today) : orderedDays;
  const pastDays = isThisMonth ? orderedDays.filter((d) => d < today) : [];

  const query = (next: Partial<typeof params>) => {
    const merged = { ...params, ...next };
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(merged)) if (value) qs.set(key, value);
    const s = qs.toString();
    return `${BASE_PATH}${s ? `?${s}` : ""}`;
  };
  const prev = shiftMonth(year, month, -1);
  const next = shiftMonth(year, month, 1);
  const monthLabel = formatMonthLabel(year, month);

  const regionLabel = params.state
    ? [...places.states, ...places.uts].find((p: { slug: string }) => p.slug === params.state)?.name
    : params.scope === "central"
      ? "Central government"
      : params.scope === "state"
        ? "All states"
        : null;

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={`Exam calendar: ${monthLabel}`}
        description="Application windows, last dates, exams, admit cards and results in one place. Filter by central or your state, and add any date to your phone's calendar."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Exam calendar", path: BASE_PATH },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        <section className="bento-card p-4 sm:p-6 space-y-4" aria-label="Filter the calendar">
          <CalendarFilters
            basePath={BASE_PATH}
            params={{ month: params.month, scope: params.scope, state: params.state, category: params.category, type: params.type }}
            states={places.states.map((s: { slug: string; name: string }) => ({ slug: s.slug, name: s.name }))}
            uts={places.uts.map((u: { slug: string; name: string }) => ({ slug: u.slug, name: u.name }))}
            categories={taxonomies.categories.map((c) => ({ slug: c.slug, name: c.name }))}
          />
          <nav aria-label="Type of date" className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none]">
            <ul className="flex items-center gap-2 w-max">
              {TYPE_TABS.map((tab) => {
                const active = params.type === tab.value;
                return (
                  <li key={tab.label}>
                    <Link
                      href={query({ type: tab.value })}
                      scroll={false}
                      aria-current={active ? "page" : undefined}
                      className={`inline-flex rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                        active
                          ? "bg-[#111315] border-[#111315] text-white"
                          : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:text-[#059669]"
                      }`}
                    >
                      {tab.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </section>

        <section className="bento-card p-4 sm:p-6 space-y-4" aria-labelledby="month-heading">
          <div className="flex items-center justify-between gap-3">
            <Link
              href={query({ month: monthKey(prev.year, prev.month) })}
              scroll={false}
              className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
              aria-label={`Previous month, ${formatMonthLabel(prev.year, prev.month)}`}
            >
              <ChevronLeft className="h-4 w-4" />
            </Link>
            <div className="text-center">
              <h2 id="month-heading" className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                {monthLabel}
              </h2>
              <p className="text-xs text-slate-500">
                {events.length} {events.length === 1 ? "date" : "dates"}
                {regionLabel ? ` · ${regionLabel}` : ""}
                {!isThisMonth && (
                  <>
                    {" · "}
                    <Link href={query({ month: undefined })} scroll={false} className="font-semibold text-[#059669] hover:underline">
                      Back to this month
                    </Link>
                  </>
                )}
              </p>
            </div>
            <Link
              href={query({ month: monthKey(next.year, next.month) })}
              scroll={false}
              className="inline-flex items-center justify-center h-10 w-10 rounded-full border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
              aria-label={`Next month, ${formatMonthLabel(next.year, next.month)}`}
            >
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <table className="w-full table-fixed border-separate border-spacing-1" aria-label={`${monthLabel} at a glance`}>
            <thead>
              <tr>
                {WEEKDAYS.map((d) => (
                  <th key={d} scope="col" className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 pb-1">
                    <span className="sm:hidden">{d.slice(0, 1)}</span>
                    <span className="hidden sm:inline">{d}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {buildMonthGrid(year, month).map((week, wi) => (
                <tr key={wi}>
                  {week.map((day, di) => {
                    if (!day) return <td key={di} />;
                    const dayEvents = byDay.get(day) ?? [];
                    const isToday = day === today;
                    const isPast = day < today;
                    const dayNumber = Number(day.slice(8));
                    const cellBody = (
                      <>
                        <span
                          className={`inline-flex items-center justify-center h-6 min-w-6 rounded-full text-xs font-bold tabular-nums ${
                            isToday ? "bg-[#111315] text-white px-1.5" : isPast ? "text-slate-400" : "text-slate-800"
                          }`}
                        >
                          {dayNumber}
                        </span>
                        {dayEvents.length > 0 && (
                          <>
                            <span className="flex flex-wrap gap-0.5 mt-1 sm:hidden" aria-hidden="true">
                              {dayEvents.slice(0, 4).map((e) => (
                                <span key={e.key} className={`h-1.5 w-1.5 rounded-full ${TONE[e.kind].dot}`} />
                              ))}
                            </span>
                            <span className="hidden sm:flex flex-col gap-1 mt-1">
                              {dayEvents.slice(0, 2).map((e) => (
                                <span
                                  key={e.key}
                                  className={`block truncate rounded-md border px-1.5 py-0.5 text-[10px] font-semibold leading-tight ${TONE[e.kind].chip}`}
                                >
                                  {e.title}
                                </span>
                              ))}
                              {dayEvents.length > 2 && (
                                <span className="text-[10px] font-semibold text-slate-500">+{dayEvents.length - 2} more</span>
                              )}
                            </span>
                            <span className="sr-only">
                              {dayEvents.length} {dayEvents.length === 1 ? "date" : "dates"}
                            </span>
                          </>
                        )}
                      </>
                    );
                    return (
                      <td key={di} className="align-top">
                        {dayEvents.length > 0 ? (
                          <a
                            href={`#d-${day}`}
                            className={`block h-12 sm:h-24 rounded-xl border p-1 sm:p-1.5 transition hover:border-emerald-300 ${
                              isToday ? "border-[#111315] bg-white" : "border-slate-200 bg-white"
                            } ${isPast ? "opacity-60" : ""}`}
                          >
                            {cellBody}
                          </a>
                        ) : (
                          <div
                            className={`h-12 sm:h-24 rounded-xl border p-1 sm:p-1.5 ${
                              isToday ? "border-[#111315] bg-white" : "border-transparent bg-slate-50/70"
                            }`}
                          >
                            {cellBody}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-slate-600" aria-label="Colour key">
            <li className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Applications open</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-rose-500" />Last date to apply</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-sky-500" />Exam or admit card</li>
            <li className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" />Result</li>
          </ul>
        </section>

        <section className="space-y-4" aria-labelledby="list-heading">
          <h2 id="list-heading" className="text-lg font-extrabold text-slate-900 tracking-tight">
            {isThisMonth ? "Coming up this month" : `All dates in ${monthLabel}`}
          </h2>

          {events.length === 0 ? (
            <div className="bento-card p-8 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-800">No dates for these filters in {monthLabel}.</p>
              <p className="text-sm text-slate-500">
                Try another month, or{" "}
                <Link href={query({ scope: undefined, state: undefined, category: undefined, type: undefined })} className="font-semibold text-[#059669] hover:underline">
                  clear the filters
                </Link>
                .
              </p>
            </div>
          ) : upcomingDays.length === 0 ? (
            <div className="bento-card p-6 text-sm text-slate-600">
              Nothing left this month.{" "}
              <Link href={query({ month: monthKey(next.year, next.month) })} className="font-semibold text-[#059669] hover:underline">
                See {formatMonthLabel(next.year, next.month)}
              </Link>
            </div>
          ) : (
            <DayList days={upcomingDays} listDays={listDays} today={today} />
          )}

          {pastDays.length > 0 && (
            <details className="bento-card p-4 sm:p-5 group">
              <summary className="cursor-pointer text-sm font-semibold text-slate-700 list-none flex items-center justify-between">
                Earlier this month ({pastDays.reduce((n, d) => n + (listDays.get(d)?.length ?? 0), 0)})
                <ChevronRight className="h-4 w-4 transition group-open:rotate-90" />
              </summary>
              <div className="pt-4">
                <DayList days={pastDays} listDays={listDays} today={today} />
              </div>
            </details>
          )}
        </section>

        <p className="flex gap-2 text-xs text-slate-500 leading-relaxed">
          <Info className="h-4 w-4 shrink-0 text-slate-400" />
          Dates come from official notifications and the official annual calendars of each commission. Commissions do change dates, so check
          the official notice before you plan around one. Tentative dates are marked.
        </p>
      </div>
    </div>
  );
}

function DayList({ days, listDays, today }: { days: string[]; listDays: Map<string, CalendarEvent[]>; today: string }) {
  return (
    <ol className="space-y-4">
      {days.map((day) => (
        <li key={day} id={`d-${day}`} className="scroll-mt-24">
          <h3 className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            {formatDayLabel(day)}
            {day === today && <span className="rounded-full bg-[#111315] text-white px-2 py-0.5 text-[10px] normal-case tracking-normal">Today</span>}
          </h3>
          <ul className="space-y-2">
            {(listDays.get(day) ?? []).map((event) => (
              <EventRow key={event.key} event={event} />
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}

function EventRow({ event }: { event: CalendarEvent }) {
  const place = event.level === "central" ? "Central" : event.stateName ?? (event.level === "ut" ? "Union territory" : "State");
  const span = event.endDate ? `${formatDayLabel(event.date)} – ${formatDayLabel(event.endDate)}` : null;
  return (
    <li className="bento-card p-4 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-bold ${TONE[event.kind].chip}`}>
            {KIND_LABEL[event.kind]}
          </span>
          {event.tentative && (
            <span className="inline-flex rounded-full border border-dashed border-slate-300 px-2 py-0.5 text-[11px] font-semibold text-slate-500">
              Tentative
            </span>
          )}
        </div>
        <p className="text-sm font-bold text-slate-900 leading-snug">
          {event.href ? (
            <Link href={event.href} className="hover:text-[#059669] transition">
              {event.title}
            </Link>
          ) : (
            event.title
          )}
        </p>
        <p className="text-xs text-slate-500">
          {[place, event.categoryName, span, event.sourceName].filter(Boolean).join(" · ")}
        </p>
        {event.note && <p className="text-xs text-slate-600">{event.note}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a
          href={googleCalendarUrl(event, publicEnv.siteUrl)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-3.5 py-2 text-xs font-semibold transition"
        >
          <CalendarPlus className="h-3.5 w-3.5" /> Google Calendar
        </a>
        <a
          href={`${BASE_PATH}/ics?key=${encodeURIComponent(event.key)}`}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white hover:border-emerald-300 hover:text-[#059669] text-slate-700 px-3.5 py-2 text-xs font-semibold transition"
          aria-label={`Download ${event.title} as a calendar file`}
        >
          <Download className="h-3.5 w-3.5" /> .ics
        </a>
        {isSafeExternalUrl(event.sourceUrl) && (
          <a
            href={event.sourceUrl!}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#059669]"
          >
            Official <ExternalLink className="h-3 w-3" />
          </a>
        )}
      </div>
    </li>
  );
}

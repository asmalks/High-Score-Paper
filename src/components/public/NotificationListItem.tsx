import Link from "next/link";
import { CalendarClock, GraduationCap, MapPin, Users } from "lucide-react";
import { StatusBadge } from "@/components/public/StatusBadge";
import { type NotificationCardData } from "@/components/public/NotificationCard";
import {
  DEADLINE_TONE_CLASS,
  formatDisplayDate,
  formatUpdatedLabel,
  getDeadlineInfo,
  getFreshness,
  getLiveStatus,
} from "@/lib/notifications/status";

export interface NotificationListItemData extends NotificationCardData {
  application_opening_date?: string | null;
  exam_date?: string | null;
  published_at?: string | null;
  updated_at?: string | null;
}

/** A compact, scannable notification row used on every listing page. */
export function NotificationListItem({ item, today }: { item: NotificationListItemData; today: string }) {
  const authority =
    item.recruitment_boards?.short_name ||
    item.recruitment_boards?.name ||
    item.organisations?.short_name ||
    item.organisations?.name ||
    item.source_organisation_name ||
    "Recruitment";

  const levelLabel =
    item.jurisdiction_level === "central"
      ? "Central"
      : item.states?.name || item.union_territories?.name || (item.jurisdiction_level === "ut" ? "Union Territory" : "State");

  const status = getLiveStatus(item, today);
  const freshness = getFreshness(item.published_at, item.updated_at);
  const updatedLabel = formatUpdatedLabel(item.updated_at ?? item.published_at);
  const deadline = getDeadlineInfo(item, today);
  const closingLabel = formatDisplayDate(item.application_closing_date);
  const vacancies =
    item.vacancy_display_text ||
    (typeof item.total_vacancies === "number" && item.total_vacancies > 0
      ? `${item.total_vacancies.toLocaleString("en-IN")} posts`
      : null);

  return (
    <article className="bento-card group relative p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 hover:border-emerald-200">
      <div className="min-w-0 flex-1 space-y-2.5">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-500 min-w-0">
            <span className="h-2 w-2 rounded-full bg-[#10b981] shrink-0" aria-hidden="true" />
            <span className="truncate">
              {authority} · {levelLabel}
            </span>
          </span>
          <StatusBadge status={status} />
          {freshness && (
            <span
              className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                freshness === "new" ? "bg-[#111315] text-white" : "bg-amber-50 text-amber-800 border border-amber-200/80"
              }`}
            >
              {freshness === "new" ? "New" : "Updated"}
            </span>
          )}
          {updatedLabel && <span className="text-slate-400 font-medium">{updatedLabel}</span>}
        </div>

        <h3 className="text-[17px] font-bold text-slate-900 leading-snug">
          {/* The link covers the whole card so the full row is clickable. */}
          <Link
            href={`/notifications/${item.slug}`}
            className="after:absolute after:inset-0 after:rounded-[1.25rem] group-hover:text-[#059669] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#10b981] transition"
          >
            {item.title}
          </Link>
        </h3>

        <ul className="flex flex-wrap gap-2 text-xs text-slate-600" aria-label="Key details">
          {item.qualification_summary && (
            <li className="inline-flex items-center gap-1.5 rounded-full bg-[#f8fafc] border border-slate-100 px-2.5 py-1">
              <GraduationCap className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {item.qualification_summary}
            </li>
          )}
          {vacancies && (
            <li className="inline-flex items-center gap-1.5 rounded-full bg-[#f8fafc] border border-slate-100 px-2.5 py-1">
              <Users className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {vacancies}
            </li>
          )}
          {item.job_location && (
            <li className="inline-flex items-center gap-1.5 rounded-full bg-[#f8fafc] border border-slate-100 px-2.5 py-1">
              <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
              {item.job_location}
            </li>
          )}
        </ul>
      </div>

      <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 sm:min-w-[9.5rem] pt-3 sm:pt-0 border-t sm:border-t-0 border-slate-100">
        <div className="sm:text-right">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 inline-flex items-center gap-1">
            <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" /> Last date
          </div>
          <div className="text-sm font-bold text-slate-900 tabular-nums">{closingLabel ?? "To be announced"}</div>
        </div>
        {deadline.label && (
          <span
            className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${DEADLINE_TONE_CLASS[deadline.tone]}`}
          >
            {deadline.label}
          </span>
        )}
      </div>
    </article>
  );
}

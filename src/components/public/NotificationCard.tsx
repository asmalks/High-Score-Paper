import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { formatDisplayDate, getLiveStatus } from "@/lib/notifications/status";

export interface NotificationCardData {
  id: string;
  title: string;
  slug: string;
  short_description?: string | null;
  jurisdiction_level: string;
  lifecycle_status: string;
  total_vacancies?: number | null;
  vacancy_display_text?: string | null;
  qualification_summary?: string | null;
  job_location?: string | null;
  application_opening_date?: string | null;
  application_closing_date?: string | null;
  exam_date?: string | null;
  source_organisation_name?: string | null;
  last_verified_at?: string | null;
  organisations?: { name?: string | null; short_name?: string | null } | null;
  recruitment_boards?: { name?: string | null; short_name?: string | null } | null;
  states?: { name?: string | null } | null;
  union_territories?: { name?: string | null } | null;
}

const STATUS_STYLE: Record<string, { label: string; wrap: string }> = {
  application_open: { label: "Open", wrap: "bg-[#ecfdf5] text-[#059669]" },
  application_upcoming: { label: "Upcoming", wrap: "bg-[#fefce8] text-amber-800" },
  application_closed: { label: "Closed", wrap: "bg-slate-100 text-slate-500" },
  exam_scheduled: { label: "Exam Scheduled", wrap: "bg-blue-50 text-[#1e3a8a]" },
  admit_card_released: { label: "Admit Card", wrap: "bg-amber-50 text-amber-800" },
  result_published: { label: "Result Out", wrap: "bg-teal-50 text-teal-800" },
  cancelled: { label: "Cancelled", wrap: "bg-red-50 text-red-700" },
};

export function NotificationCard({ item }: { item: NotificationCardData }) {
  const authority =
    item.recruitment_boards?.short_name ||
    item.recruitment_boards?.name ||
    item.organisations?.short_name ||
    item.organisations?.name ||
    item.source_organisation_name ||
    "Recruitment";

  const liveStatus = getLiveStatus(item);
  const statusMeta = STATUS_STYLE[liveStatus] ?? {
    label: liveStatus.replace(/_/g, " "),
    wrap: "bg-slate-100 text-slate-600",
  };

  const vacancyText =
    item.vacancy_display_text ||
    (typeof item.total_vacancies === "number" && item.total_vacancies > 0
      ? item.total_vacancies.toLocaleString("en-IN")
      : "As per notice");

  const levelLabel =
    item.jurisdiction_level === "central"
      ? "Central"
      : item.states?.name || item.union_territories?.name || "State";

  return (
    <article className="bento-card p-6 flex flex-col justify-between space-y-4 group hover:border-emerald-200">
      <div className="space-y-3.5">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-slate-500 truncate">
            <span className="h-2 w-2 rounded-full bg-[#10b981] shrink-0" />
            <span className="truncate">{authority} · {levelLabel}</span>
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${statusMeta.wrap}`}>
            {statusMeta.label}
          </span>
        </div>

        <h3 className="text-[17px] font-bold text-slate-900 leading-snug line-clamp-2">
          <Link href={`/notifications/${item.slug}`} className="hover:text-[#059669] transition">
            {item.title}
          </Link>
        </h3>

        <div className="grid grid-cols-2 gap-3 rounded-xl bg-[#f8fafc] p-3.5 text-xs">
          <div>
            <div className="text-[11px] text-slate-500">Vacancies</div>
            <div className="font-bold text-slate-900 mt-0.5 truncate tabular-nums">
              {vacancyText}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-500">Last date</div>
            <div className="font-bold text-slate-900 mt-0.5 truncate tabular-nums">
              {formatDisplayDate(item.application_closing_date) ?? "TBA"}
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        {item.last_verified_at ? (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669]">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Checked{" "}
            {formatDisplayDate(String(item.last_verified_at).slice(0, 10))}
          </span>
        ) : (
          <span className="text-xs text-slate-500">Official notification linked</span>
        )}

        <Link
          href={`/notifications/${item.slug}`}
          aria-label={`Read ${item.title}`}
          className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center transition"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </div>
    </article>
  );
}

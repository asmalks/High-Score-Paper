import Link from "next/link";
import type { StatusTab } from "@/lib/data/public-queries";
import { toQueryString, type ListingQuery } from "@/lib/notifications/listing-params";

const TAB_LABEL: Record<StatusTab, string> = {
  all: "All",
  application_open: "Active",
  application_upcoming: "Upcoming",
  application_closed: "Closed",
  cancelled: "Cancelled",
  admit_card_released: "Admit card",
  result_published: "Result",
};

const APPLICATION_TABS: StatusTab[] = ["all", "application_open", "application_upcoming", "application_closed", "cancelled"];
const STAGE_TABS: StatusTab[] = ["admit_card_released", "result_published"];
/** Shown even with zero results so the main sections are always in the same place. */
const ALWAYS_SHOWN = new Set<StatusTab>(["all", "application_open", "application_upcoming", "application_closed", "cancelled"]);

/** Recruitment status sections with live counts, above every listing. */
export function StatusTabs({
  basePath,
  query,
  counts,
}: {
  basePath: string;
  query: ListingQuery;
  counts: Record<StatusTab, number>;
}) {
  const active: StatusTab = (query.status as StatusTab | undefined) ?? (query.closing ? "application_open" : "all");

  const hrefFor = (tab: StatusTab) =>
    `${basePath}${toQueryString({
      ...query,
      status: tab === "all" ? undefined : tab,
      // "Closing within" only applies to active applications.
      closing: tab === "application_open" ? query.closing : undefined,
    })}`;

  const visible = (tab: StatusTab) => ALWAYS_SHOWN.has(tab) || counts[tab] > 0 || tab === active;

  const renderTab = (tab: StatusTab) => {
    const isActive = tab === active;
    return (
      <li key={tab} className="shrink-0">
        <Link
          href={hrefFor(tab)}
          scroll={false}
          aria-current={isActive ? "page" : undefined}
          className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
            isActive
              ? "bg-[#111315] border-[#111315] text-white"
              : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300 hover:text-[#059669]"
          }`}
        >
          {TAB_LABEL[tab]}
          <span
            className={`tabular-nums rounded-full px-1.5 py-px text-[10px] font-bold ${
              isActive ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"
            }`}
          >
            {counts[tab]}
          </span>
        </Link>
      </li>
    );
  };

  const stageTabs = STAGE_TABS.filter(visible);

  return (
    <nav aria-label="Recruitment status" className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none]">
      <ul className="flex items-center gap-2 w-max">
        {APPLICATION_TABS.filter(visible).map(renderTab)}
        {stageTabs.length > 0 && (
          <li aria-hidden="true" className="shrink-0 h-5 w-px bg-slate-200 mx-1" />
        )}
        {stageTabs.map(renderTab)}
      </ul>
    </nav>
  );
}

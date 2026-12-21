"use client";

import Link from "next/link";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { toQueryString, type ListingQuery } from "@/lib/notifications/listing-params";

export interface ActiveFilterChip {
  label: string;
  /** URL of this listing with the filter removed. */
  href: string;
}

export function ListingToolbar({
  basePath,
  query,
  total,
  chips,
  filterSlot,
}: {
  basePath: string;
  query: ListingQuery;
  total: number;
  chips: ActiveFilterChip[];
  /** The mobile "Filters" button, shown in this row on small screens. */
  filterSlot?: React.ReactNode;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const sort = query.sort === "closing" || query.sort === "updated" ? query.sort : "newest";

  function setSort(value: string) {
    startTransition(() => {
      router.push(`${basePath}${toQueryString({ ...query, sort: value === "closing" || value === "updated" ? value : undefined })}`, {
        scroll: false,
      });
    });
  }

  return (
    <div className="space-y-3" aria-busy={isPending}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {filterSlot}
          <p className="text-sm font-semibold text-slate-800 tabular-nums" aria-live="polite">
            {total} notification{total === 1 ? "" : "s"}
          </p>
        </div>
        <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">
          Sort by
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-800 focus:border-[#10b981] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20 cursor-pointer"
          >
            <option value="newest">Newest first</option>
            <option value="closing">Closing soonest</option>
            <option value="updated">Recently updated</option>
          </select>
        </label>
      </div>

      {chips.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2" aria-label="Active filters">
          {chips.map((chip) => (
            <li key={chip.label}>
              <Link
                href={chip.href}
                scroll={false}
                aria-label={`Remove filter: ${chip.label}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] border border-emerald-200/70 text-[#047857] px-3 py-1 text-xs font-semibold hover:bg-emerald-100 transition"
              >
                {chip.label}
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </li>
          ))}
          {chips.length > 1 && (
            <li>
              <Link
                href={basePath}
                scroll={false}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-2 px-1"
              >
                Clear all
              </Link>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

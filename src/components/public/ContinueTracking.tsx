"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ListChecks } from "lucide-react";
import { TRACKER_INDEX_KEY, parseIndex, percent, type TrackerIndexEntry } from "@/lib/syllabus/progress";

/** "Continue where you left off": syllabus trackers started on this device. Renders nothing for new visitors. */
export function ContinueTracking() {
  const [entries, setEntries] = useState<TrackerIndexEntry[]>([]);

  useEffect(() => {
    try {
      setEntries(parseIndex(window.localStorage.getItem(TRACKER_INDEX_KEY)).slice(0, 3));
    } catch {
      setEntries([]);
    }
  }, []);

  if (entries.length === 0) return null;

  return (
    <section aria-labelledby="continue-heading" className="bento-card p-5 sm:p-6 space-y-4">
      <h2 id="continue-heading" className="flex items-center gap-2 text-base font-bold text-slate-900">
        <ListChecks className="h-5 w-5 text-[#059669]" aria-hidden="true" /> Continue your syllabus
      </h2>
      <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {entries.map((e) => {
          const value = percent(e.done, e.total);
          return (
            <li key={e.slug}>
              <Link
                href={`/exams/${e.slug}/syllabus`}
                className="block rounded-2xl border border-slate-200 bg-white p-4 space-y-2 hover:border-emerald-300 transition"
              >
                <span className="block text-sm font-semibold text-slate-900 truncate">{e.title}</span>
                <span className="block h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <span className="block h-full rounded-full bg-[#10b981]" style={{ width: `${value}%` }} />
                </span>
                <span className="block text-xs text-slate-500 tabular-nums">
                  {e.done} of {e.total} topics · {value}%
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

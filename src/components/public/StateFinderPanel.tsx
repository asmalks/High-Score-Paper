"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

interface RegionItem {
  slug: string;
  name: string;
  psc_name?: string | null;
}

export function StateFinderPanel({
  title,
  states,
  uts,
}: {
  title: string;
  states: RegionItem[];
  uts: RegionItem[];
}) {
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<"featured" | "states" | "uts">("featured");

  const filteredStates = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q) {
      return states.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          (s.psc_name && s.psc_name.toLowerCase().includes(q))
      );
    }
    return scope === "featured" ? states.slice(0, 12) : states;
  }, [states, query, scope]);

  const filteredUts = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return uts;
    return uts.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        (u.psc_name && u.psc_name.toLowerCase().includes(q))
    );
  }, [uts, query]);

  const showStates = query.trim() !== "" || scope !== "uts";
  const showUts = query.trim() !== "" || scope === "uts" || scope === "featured";

  return (
    <section className="bento-card p-6 sm:p-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">{title}</h2>
          <p className="text-sm text-slate-500 mt-1">
            Filter any of the 28 Indian States and 8 Union Territories with dedicated State PSC alerts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter state or PSC..."
              aria-label="Filter states and union territories"
              className="rounded-full border border-slate-200 bg-slate-50/80 focus:bg-white pl-8 pr-3.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-[#2563eb] focus:outline-none w-48 sm:w-56 transition"
            />
          </div>

          <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => { setScope("featured"); setQuery(""); }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                scope === "featured" && !query ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              }`}
            >
              Top 12
            </button>
            <button
              type="button"
              onClick={() => { setScope("states"); setQuery(""); }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                scope === "states" && !query ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              }`}
            >
              All 28 States
            </button>
            <button
              type="button"
              onClick={() => { setScope("uts"); setQuery(""); }}
              className={`rounded-full px-3 py-1 font-semibold transition cursor-pointer ${
                scope === "uts" && !query ? "bg-white text-slate-900 shadow-2xs" : "text-slate-600"
              }`}
            >
              8 UTs
            </button>
          </div>

          <Link
            href="/government-jobs/states"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] text-white hover:bg-[#2563eb] px-4 py-2 text-xs font-semibold transition"
          >
            Full Directory <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {showStates && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
          {filteredStates.length === 0 ? (
            <div className="col-span-full text-xs text-slate-500 py-3">
              No matching states for &ldquo;{query}&rdquo;.
            </div>
          ) : (
            filteredStates.map((s) => (
              <Link
                key={s.slug}
                href={`/government-jobs/states/${s.slug}`}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 hover:bg-white hover:border-[#2563eb] hover:shadow-xs p-3.5 transition"
              >
                <div className="font-bold text-sm text-slate-900 truncate">{s.name}</div>
                <div className="text-[11px] text-slate-500 truncate mt-0.5">{s.psc_name || "State PSC"}</div>
              </Link>
            ))
          )}
        </div>
      )}

      {showUts && filteredUts.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
            Union Territories:
          </span>
          {filteredUts.map((ut) => (
            <Link
              key={ut.slug}
              href={`/government-jobs/union-territories/${ut.slug}`}
              className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:border-[#2563eb] hover:text-[#2563eb] transition"
            >
              {ut.name}
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Search, SlidersHorizontal, X } from "lucide-react";
import { toQueryString, type ListingKey, type ListingQuery } from "@/lib/notifications/listing-params";

interface FilterOption {
  slug: string;
  name: string;
}

const CLOSING_OPTIONS = [
  { value: "7", label: "7 days" },
  { value: "15", label: "15 days" },
  { value: "30", label: "30 days" },
];

/**
 * Listing filters. Every change updates the URL immediately (no "Apply" step), so
 * results, the back button and shared links always match what is selected.
 */
export function ListingFilters({
  basePath,
  query,
  locked,
  total,
  states,
  categories,
  qualifications,
}: {
  basePath: string;
  query: ListingQuery;
  locked: ListingKey[];
  total: number;
  states: FilterOption[];
  categories: FilterOption[];
  qualifications: FilterOption[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [keyword, setKeyword] = useState(query.q ?? "");
  const debounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setKeyword(query.q ?? ""), [query.q]);
  useEffect(() => () => {
    if (debounce.current) clearTimeout(debounce.current);
  }, []);

  useEffect(() => {
    if (!sheetOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheetOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [sheetOpen]);

  function navigate(changes: ListingQuery) {
    const next: ListingQuery = { ...query, ...changes };
    // A closing-date window only makes sense for open applications.
    if (changes.status && changes.status !== "application_open") next.closing = undefined;
    startTransition(() => {
      router.push(`${basePath}${toQueryString(next)}`, { scroll: false });
    });
  }

  function onKeywordChange(value: string) {
    setKeyword(value);
    if (debounce.current) clearTimeout(debounce.current);
    debounce.current = setTimeout(() => navigate({ q: value.trim() || undefined }), 450);
  }

  const isLocked = (k: ListingKey) => locked.includes(k);
  const activeCount = (["q", "jurisdiction", "state", "category", "qualification", "closing"] as const).filter(
    (k) => query[k] && !isLocked(k)
  ).length;

  const fieldCls =
    "w-full rounded-xl border border-slate-200 bg-[#f8fafc] focus:bg-white px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#10b981] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20 transition";
  const labelCls = "block text-xs font-semibold text-slate-600 mb-1.5";

  const fields = (
    <div className="space-y-4">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (debounce.current) clearTimeout(debounce.current);
          navigate({ q: keyword.trim() || undefined });
        }}
      >
        <label htmlFor="filter-q" className={labelCls}>
          Keyword
        </label>
        <div className="relative">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            id="filter-q"
            type="search"
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="Post, board, exam…"
            className={`${fieldCls} pl-9`}
          />
        </div>
      </form>

      {!isLocked("jurisdiction") && (
        <fieldset>
          <legend className={labelCls}>Government level</legend>
          <div className="flex flex-wrap gap-1.5">
            {[
              { value: "", label: "All" },
              { value: "central", label: "Central" },
              { value: "state", label: "State" },
              { value: "ut", label: "UT" },
            ].map((opt) => {
              const active = (query.jurisdiction ?? "") === opt.value;
              return (
                <button
                  key={opt.value || "all"}
                  type="button"
                  aria-pressed={active}
                  onClick={() => navigate({ jurisdiction: opt.value || undefined })}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                    active
                      ? "bg-[#111315] border-[#111315] text-white"
                      : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {!isLocked("state") && (
        <div>
          <label htmlFor="filter-state" className={labelCls}>
            State
          </label>
          <select
            id="filter-state"
            value={query.state ?? ""}
            onChange={(e) => navigate({ state: e.target.value || undefined })}
            className={fieldCls}
          >
            <option value="">All states</option>
            {states.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {!isLocked("qualification") && (
        <div>
          <label htmlFor="filter-qualification" className={labelCls}>
            Qualification
          </label>
          <select
            id="filter-qualification"
            value={query.qualification ?? ""}
            onChange={(e) => navigate({ qualification: e.target.value || undefined })}
            className={fieldCls}
          >
            <option value="">Any qualification</option>
            {qualifications.map((q) => (
              <option key={q.slug} value={q.slug}>
                {q.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {!isLocked("category") && (
        <div>
          <label htmlFor="filter-category" className={labelCls}>
            Category
          </label>
          <select
            id="filter-category"
            value={query.category ?? ""}
            onChange={(e) => navigate({ category: e.target.value || undefined })}
            className={fieldCls}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <fieldset>
        <legend className={labelCls}>Closing within</legend>
        <div className="flex flex-wrap gap-1.5">
          {CLOSING_OPTIONS.map((opt) => {
            const active = query.closing === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() =>
                  navigate(active ? { closing: undefined } : { closing: opt.value, status: undefined })
                }
                className={`rounded-full px-3 py-1.5 text-xs font-semibold border transition cursor-pointer ${
                  active
                    ? "bg-[#111315] border-[#111315] text-white"
                    : "bg-white border-slate-200 text-slate-700 hover:border-slate-300"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </fieldset>
    </div>
  );

  const pendingNote = (
    <span aria-live="polite" className="inline-flex items-center gap-1.5 text-xs text-slate-500">
      {isPending && (
        <>
          <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> Updating…
        </>
      )}
    </span>
  );

  return (
    <>
      {/* Mobile trigger */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setSheetOpen(true)}
          aria-haspopup="dialog"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#059669]" aria-hidden="true" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-[#10b981] text-white text-[11px] font-bold px-1.5 min-w-5 text-center">
              {activeCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop panel */}
      <aside aria-label="Filters" className="hidden lg:block bento-card p-6 h-fit sticky top-24">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#059669]" aria-hidden="true" />
            Filters
          </h2>
          {pendingNote}
        </div>
        {fields}
      </aside>

      {/* Mobile bottom sheet */}
      {sheetOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-labelledby="filter-sheet-title">
          <div className="absolute inset-0 bg-black/40" onClick={() => setSheetOpen(false)} aria-hidden="true" />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] flex flex-col rounded-t-3xl bg-white shadow-xl">
            <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
              <h2 id="filter-sheet-title" className="text-base font-bold text-slate-900">
                Filters
              </h2>
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                aria-label="Close filters"
                className="h-9 w-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="overflow-y-auto px-5 py-4">{fields}</div>
            <div className="border-t border-slate-100 px-5 py-3 flex items-center justify-between gap-3">
              {pendingNote}
              <button
                type="button"
                onClick={() => setSheetOpen(false)}
                className="rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-6 py-3 text-sm font-semibold transition cursor-pointer"
              >
                Show {total} result{total === 1 ? "" : "s"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

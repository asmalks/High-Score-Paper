"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { SlidersHorizontal, X } from "lucide-react";

interface FilterOption {
  slug: string;
  name: string;
}

export function FilterSidebar({
  basePath,
  currentFilters,
  states,
  categories,
  qualifications,
}: {
  basePath: string;
  currentFilters: {
    jurisdiction?: string;
    state?: string;
    category?: string;
    qualification?: string;
    status?: string;
    q?: string;
  };
  states: FilterOption[];
  categories: FilterOption[];
  qualifications: FilterOption[];
}) {
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const [jurisdiction, setJurisdiction] = useState(currentFilters.jurisdiction ?? "");
  const [state, setState] = useState(currentFilters.state ?? "");
  const [category, setCategory] = useState(currentFilters.category ?? "");
  const [qualification, setQualification] = useState(currentFilters.qualification ?? "");
  const [status, setStatus] = useState(currentFilters.status ?? "");
  const [q, setQ] = useState(currentFilters.q ?? "");

  function applyFilters(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (jurisdiction) params.set("jurisdiction", jurisdiction);
    if (state) params.set("state", state);
    if (category) params.set("category", category);
    if (qualification) params.set("qualification", qualification);
    if (status) params.set("status", status);
    if (q.trim()) params.set("q", q.trim());

    setMobileOpen(false);
    const qs = params.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath);
  }

  function clearAll() {
    setJurisdiction("");
    setState("");
    setCategory("");
    setQualification("");
    setStatus("");
    setQ("");
    setMobileOpen(false);
    router.push(basePath);
  }

  const selectCls =
    "w-full rounded-xl border border-slate-200 bg-[#f8fafc] focus:bg-white px-3.5 py-2 text-sm text-slate-800 focus:border-[#10b981] focus:outline-none transition";

  const formBody = (
    <form onSubmit={applyFilters} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Keyword</label>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Post, board, exam..."
          className={selectCls}
        />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Government Level</label>
        <select
          value={jurisdiction}
          onChange={(e) => setJurisdiction(e.target.value)}
          className={selectCls}
        >
          <option value="">All Levels</option>
          <option value="central">Central Government</option>
          <option value="state">State Government</option>
          <option value="ut">Union Territory</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">State</label>
        <select
          value={state}
          onChange={(e) => setState(e.target.value)}
          className={selectCls}
        >
          <option value="">All States</option>
          {states.map((s) => (
            <option key={s.slug} value={s.slug}>{s.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Category</label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className={selectCls}
        >
          <option value="">All Categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>{c.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Qualification</label>
        <select
          value={qualification}
          onChange={(e) => setQualification(e.target.value)}
          className={selectCls}
        >
          <option value="">Any Qualification</option>
          {qualifications.map((ql) => (
            <option key={ql.slug} value={ql.slug}>{ql.name}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-600 mb-1.5">Application Status</label>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className={selectCls}
        >
          <option value="">All Statuses</option>
          <option value="application_open">Application Open</option>
          <option value="application_upcoming">Upcoming</option>
          <option value="exam_scheduled">Exam Scheduled</option>
          <option value="admit_card_released">Admit Card Released</option>
          <option value="result_published">Result Published</option>
          <option value="application_closed">Closed</option>
        </select>
      </div>

      <div className="flex gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 rounded-full bg-[#111315] hover:bg-[#10b981] text-white py-2.5 text-xs font-semibold cursor-pointer transition"
        >
          Apply Filters
        </button>
        <button
          type="button"
          onClick={clearAll}
          className="rounded-full border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 hover:border-slate-300 cursor-pointer transition"
        >
          Reset
        </button>
      </div>
    </form>
  );

  return (
    <>
      <div className="lg:hidden mb-4">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 cursor-pointer"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#059669]" /> Filter Notifications
        </button>
      </div>

      <aside className="hidden lg:block bento-card p-6 h-fit sticky top-24">
        <h2 className="text-sm font-bold text-slate-900 mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-[#059669]" />
          Filter Notifications
        </h2>
        {formBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-80 max-w-full bg-white h-full p-5 overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Filters</h2>
              <button type="button" onClick={() => setMobileOpen(false)} className="cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>
            {formBody}
          </div>
        </div>
      )}
    </>
  );
}

"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Columns3 } from "lucide-react";
import { MAX_COMPARE } from "@/lib/exams/compare";

/** Pick up to three exams; the comparison lives in the URL so it can be shared. */
export function ExamComparePicker({
  options,
  selected,
}: {
  options: Array<{ slug: string; title: string; category?: string | null }>;
  selected: string[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [picks, setPicks] = useState<string[]>(() => {
    const p = selected.slice(0, MAX_COMPARE);
    while (p.length < MAX_COMPARE) p.push("");
    return p;
  });

  const chosen = picks.filter(Boolean);
  const unique = Array.from(new Set(chosen));

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (unique.length < 2) return;
    startTransition(() => router.push(`/exams/compare?exams=${unique.join(",")}`, { scroll: false }));
  }

  return (
    <form onSubmit={submit} className="bento-card p-5 sm:p-6 space-y-4" aria-busy={isPending}>
      <div>
        <h2 className="text-lg font-bold text-slate-900">Compare exams side by side</h2>
        <p className="text-sm text-slate-500 mt-1">Choose two or three exams.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {picks.map((value, i) => (
          <div key={i}>
            <label htmlFor={`compare-${i}`} className="block text-xs font-semibold text-slate-600 mb-1.5">
              Exam {i + 1}
              {i === 2 && <span className="font-normal text-slate-400"> (optional)</span>}
            </label>
            <select
              id={`compare-${i}`}
              value={value}
              onChange={(e) => setPicks((prev) => prev.map((p, j) => (j === i ? e.target.value : p)))}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-[#10b981] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20"
            >
              <option value="">Choose an exam</option>
              {options.map((o) => (
                <option key={o.slug} value={o.slug} disabled={picks.includes(o.slug) && value !== o.slug}>
                  {o.category ? `${o.category} · ` : ""}
                  {o.title}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      <button
        type="submit"
        disabled={unique.length < 2 || isPending}
        className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] disabled:opacity-40 text-white px-5 py-2.5 text-sm font-semibold transition"
      >
        <Columns3 className="h-4 w-4" aria-hidden="true" />
        {isPending ? "Loading…" : "Compare"}
      </button>
    </form>
  );
}

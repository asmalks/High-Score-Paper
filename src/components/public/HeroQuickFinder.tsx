"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, MapPin, Landmark } from "lucide-react";

interface QuickOption {
  slug: string;
  name: string;
  psc_name?: string | null;
}

export function HeroQuickFinder({
  qualifications,
  states,
  uts,
}: {
  qualifications: QuickOption[];
  states: QuickOption[];
  uts: QuickOption[];
}) {
  const router = useRouter();

  function handleRegionJump(value: string) {
    if (!value) return;
    router.push(value);
  }

  return (
    <div className="space-y-4 pt-1">
      {/* Primary Quick Controls: State/UT Jump + Direct Level Links */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative flex-1 max-w-xs">
          <MapPin className="h-4 w-4 text-[#059669] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            aria-label="Jump to State or Union Territory jobs"
            defaultValue=""
            onChange={(e) => handleRegionJump(e.target.value)}
            className="w-full appearance-none rounded-full border border-slate-200 bg-white hover:border-slate-300 pl-10 pr-8 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 shadow-2xs focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/15 cursor-pointer transition"
          >
            <option value="" disabled>
              Jump to your State / UT...
            </option>
            <optgroup label="28 States">
              {states.map((s) => (
                <option key={s.slug} value={`/government-jobs/states/${s.slug}`}>
                  {s.name} {s.psc_name ? `(${s.psc_name})` : ""}
                </option>
              ))}
            </optgroup>
            <optgroup label="8 Union Territories">
              {uts.map((u) => (
                <option key={u.slug} value={`/government-jobs/union-territories/${u.slug}`}>
                  {u.name}
                </option>
              ))}
            </optgroup>
          </select>
        </div>

        <Link
          href="/government-jobs/central"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0f172a] hover:bg-[#2563eb] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition shadow-xs"
        >
          <Landmark className="h-4 w-4" />
          Central Govt Jobs
        </Link>

        <Link
          href="/exams"
          className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white hover:border-slate-300 text-slate-700 px-5 py-2.5 text-xs sm:text-sm font-semibold transition shadow-2xs"
        >
          Exam Directory
        </Link>
      </div>

      {/* 1-Click Qualification Filter Pills */}
      {qualifications.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
            <GraduationCap className="h-3.5 w-3.5 text-slate-400" />
            By Eligibility:
          </span>
          {qualifications.slice(0, 6).map((q) => (
            <Link
              key={q.slug}
              href={`/government-jobs/qualification/${q.slug}`}
              className="rounded-full border border-slate-200/90 bg-white/90 hover:bg-[#eff6ff] hover:border-[#2563eb]/50 hover:text-[#1e3a8a] px-3 py-1 text-xs font-medium text-slate-700 transition"
            >
              {q.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

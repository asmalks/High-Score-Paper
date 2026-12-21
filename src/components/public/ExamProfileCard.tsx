import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export interface ExamCardData {
  id: string;
  title: string;
  slug: string;
  short_name?: string | null;
  jurisdiction_level: string;
  qualification_summary?: string | null;
  age_criteria_summary?: string | null;
  exam_categories?: { name?: string | null; slug?: string | null } | null;
  organisations?: { name?: string | null; short_name?: string | null } | null;
  states?: { name?: string | null } | null;
}

/** One exam profile in a grid. The whole card links to the exam roadmap. */
export function ExamProfileCard({ exam: ex }: { exam: ExamCardData }) {
  const level =
    ex.jurisdiction_level === "central" ? "Central" : ex.states?.name || (ex.jurisdiction_level === "ut" ? "Union Territory" : "State");
  return (
    <article className="bento-card group relative h-full p-5 flex flex-col gap-4 hover:border-emerald-200">
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <span className="h-2 w-2 rounded-full bg-[#10b981]" aria-hidden="true" />
          {ex.exam_categories?.name ?? "Exam"} · {level}
        </p>
        <h3 className="text-base font-bold text-slate-900 leading-snug">
          <Link
            href={`/exams/${ex.slug}`}
            className="after:absolute after:inset-0 after:rounded-[1.25rem] group-hover:text-[#059669] focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-[#10b981] transition"
          >
            {ex.title}
          </Link>
        </h3>
        {ex.organisations?.name && (
          <p className="text-xs text-slate-500">Conducted by {ex.organisations.short_name || ex.organisations.name}</p>
        )}
      </div>
      <dl className="mt-auto grid grid-cols-1 gap-2 text-xs">
        {ex.qualification_summary && (
          <div className="rounded-xl bg-[#f8fafc] px-3 py-2">
            <dt className="text-slate-400">Qualification</dt>
            <dd className="font-semibold text-slate-800 line-clamp-2">{ex.qualification_summary}</dd>
          </div>
        )}
        {ex.age_criteria_summary && (
          <div className="rounded-xl bg-[#f8fafc] px-3 py-2">
            <dt className="text-slate-400">Age</dt>
            <dd className="font-semibold text-slate-800 line-clamp-2">{ex.age_criteria_summary}</dd>
          </div>
        )}
      </dl>
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669]" aria-hidden="true">
        View exam roadmap <ArrowUpRight className="h-3.5 w-3.5" />
      </span>
    </article>
  );
}

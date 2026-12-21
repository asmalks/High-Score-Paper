import Link from "next/link";
import type { InterviewExperience } from "@/lib/data/interview";
import { OUTCOME_LABEL, splitQuestions } from "@/lib/data/interview";

export function InterviewExperienceCard({ experience }: { experience: InterviewExperience }) {
  const questions = splitQuestions(experience.questionsText);
  return (
    <Link
      href={`/interview-corner/experiences/${experience.slug}`}
      className="group flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-300 transition"
    >
      <span className="text-sm font-bold text-slate-900 leading-snug group-hover:text-[#059669]">
        {experience.exam?.title ?? experience.examName}
        {experience.year ? ` · ${experience.year}` : ""}
      </span>
      <span className="mt-1 text-xs text-slate-500">
        {[experience.postName, experience.outcome !== "not_shared" ? OUTCOME_LABEL[experience.outcome] : null, `${questions.length} questions`]
          .filter(Boolean)
          .join(" · ")}
      </span>
      {questions.length > 0 && (
        <ul className="mt-3 space-y-1 text-xs text-slate-600">
          {questions.slice(0, 2).map((q, i) => (
            <li key={i} className="line-clamp-1">
              “{q}”
            </li>
          ))}
        </ul>
      )}
      <span className="mt-auto pt-3 text-[11px] text-slate-400">Shared by {experience.displayName ?? "a candidate"}</span>
    </Link>
  );
}

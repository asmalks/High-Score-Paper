"use client";

import { useState } from "react";
import { Check, RotateCcw, X } from "lucide-react";
import type { QuizQuestion } from "@/lib/gk/content";

/** The quick self-check at the end of a GK note. Answers stay hidden until "Check answers". */
export function GkQuiz({ questions, title = "Quick check" }: { questions: QuizQuestion[]; title?: string }) {
  const [picked, setPicked] = useState<Array<number | null>>(() => questions.map(() => null));
  const [checked, setChecked] = useState(false);

  if (questions.length === 0) return null;

  const answered = picked.filter((p) => p !== null).length;
  const score = picked.reduce<number>((n, p, i) => n + (p === questions[i].answer ? 1 : 0), 0);

  const reset = () => {
    setPicked(questions.map(() => null));
    setChecked(false);
  };

  return (
    <section aria-labelledby="quiz-heading" className="bento-card p-5 sm:p-7 space-y-5 print:hidden">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 id="quiz-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
            {title}
          </h2>
          <p className="text-xs text-slate-500">
            {questions.length} {questions.length === 1 ? "question" : "questions"} · pick an answer for each, then check
          </p>
        </div>
        {checked && (
          <p className="text-sm font-bold text-slate-900" aria-live="polite">
            You got {score} of {questions.length}
            {score === questions.length ? ". Well done." : "."}
          </p>
        )}
      </div>

      <ol className="space-y-5">
        {questions.map((q, qi) => {
          const name = `q-${qi}`;
          return (
            <li key={qi}>
              <fieldset className="space-y-2">
                <legend className="text-sm font-semibold text-slate-900 leading-snug mb-2">
                  {qi + 1}. {q.question}
                </legend>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((option, oi) => {
                    const isPicked = picked[qi] === oi;
                    const isAnswer = q.answer === oi;
                    const tone = !checked
                      ? isPicked
                        ? "border-[#111315] bg-slate-50"
                        : "border-slate-200 hover:border-emerald-300"
                      : isAnswer
                        ? "border-emerald-400 bg-[#ecfdf5]"
                        : isPicked
                          ? "border-rose-300 bg-rose-50"
                          : "border-slate-200 opacity-70";
                    return (
                      <label
                        key={oi}
                        className={`flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition ${tone} ${checked ? "cursor-default" : ""}`}
                      >
                        <input
                          type="radio"
                          name={name}
                          checked={isPicked}
                          disabled={checked}
                          onChange={() => setPicked((prev) => prev.map((p, i) => (i === qi ? oi : p)))}
                          className="h-4 w-4 shrink-0 accent-[#111315]"
                        />
                        <span className="flex-1 text-slate-800">{option}</span>
                        {checked && isAnswer && <Check className="h-4 w-4 text-emerald-600" aria-label="Correct answer" />}
                        {checked && isPicked && !isAnswer && <X className="h-4 w-4 text-rose-600" aria-label="Your answer, incorrect" />}
                      </label>
                    );
                  })}
                </div>
                {checked && q.explanation && <p className="text-xs text-slate-600 pl-1">{q.explanation}</p>}
              </fieldset>
            </li>
          );
        })}
      </ol>

      <div className="flex flex-wrap items-center gap-3">
        {!checked ? (
          <button
            type="button"
            onClick={() => setChecked(true)}
            disabled={answered === 0}
            className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] disabled:opacity-40 disabled:hover:bg-[#111315] text-white px-5 py-2.5 text-sm font-semibold transition"
          >
            Check answers
          </button>
        ) : (
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-emerald-300 hover:text-[#059669] text-slate-800 px-5 py-2.5 text-sm font-semibold transition"
          >
            <RotateCcw className="h-4 w-4" /> Try again
          </button>
        )}
        {!checked && answered < questions.length && answered > 0 && (
          <span className="text-xs text-slate-500">
            {questions.length - answered} not answered yet
          </span>
        )}
      </div>
    </section>
  );
}

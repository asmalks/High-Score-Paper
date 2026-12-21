"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useTurnstile } from "@/components/public/useTurnstile";

type ExamOption = { id: string; title: string };

const OUTCOMES = [
  { value: "not_shared", label: "Prefer not to say" },
  { value: "selected", label: "Selected" },
  { value: "not_selected", label: "Not selected" },
  { value: "awaiting", label: "Result awaited" },
];

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400";

function Field({ label, hint, children, htmlFor }: { label: string; hint?: string; children: React.ReactNode; htmlFor: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-slate-700">
        {label}
      </label>
      {children}
      {hint && <p className="text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}

/** "Share your interview experience". Goes to editors first; nothing is published straight away. */
export function InterviewExperienceForm({ exams, defaultExamId = "" }: { exams: ExamOption[]; defaultExamId?: string }) {
  const [form, setForm] = useState({
    exam_id: defaultExamId,
    exam_name: exams.find((e) => e.id === defaultExamId)?.title ?? "",
    post_name: "",
    interview_year: String(new Date().getFullYear()),
    board_name: "",
    duration_minutes: "",
    outcome: "not_shared",
    questions_text: "",
    experience_text: "",
    tips_text: "",
    display_name: "",
    contact: "",
    consent: false,
    website_hp: "",
  });
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const { ref: turnstileRef, token, enabled: siteKey } = useTurnstile(state !== "sent");

  const set = (key: keyof typeof form, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const onExam = (id: string) => {
    const exam = exams.find((e) => e.id === id);
    setForm((f) => ({ ...f, exam_id: id, exam_name: exam ? exam.title : id === "" ? f.exam_name : "" }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setState("sending");
    try {
      const res = await fetch("/api/interview-experiences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, turnstile_token: token }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Something went wrong. Please try again.");
        setState("idle");
        return;
      }
      setState("sent");
    } catch {
      setError("You seem to be offline. Please try again.");
      setState("idle");
    }
  }

  if (state === "sent") {
    return (
      <div className="bento-card p-8 text-center space-y-3" role="status">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#10b981]" aria-hidden="true" />
        <p className="text-lg font-bold text-slate-900">Thank you for sharing</p>
        <p className="text-sm text-slate-600 max-w-md mx-auto">
          An editor will read it, remove anything personal, and publish it in the Interview Corner, usually within a few days.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="bento-card p-5 sm:p-8 space-y-6" noValidate>
      <fieldset className="space-y-4">
        <legend className="text-base font-bold text-slate-900 mb-1">About the interview</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Exam" htmlFor="ie-exam">
            <select id="ie-exam" className={inputClass} value={form.exam_id} onChange={(e) => onExam(e.target.value)}>
              <option value="">Other exam (type below)</option>
              {exams.map((x) => (
                <option key={x.id} value={x.id}>
                  {x.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Exam name *" htmlFor="ie-exam-name" hint="For example: Kerala PSC Assistant Professor, SBI PO, UPSC CSE">
            <input
              id="ie-exam-name"
              className={inputClass}
              value={form.exam_name}
              onChange={(e) => set("exam_name", e.target.value)}
              required
              maxLength={160}
            />
          </Field>
          <Field label="Post (optional)" htmlFor="ie-post">
            <input id="ie-post" className={inputClass} value={form.post_name} onChange={(e) => set("post_name", e.target.value)} maxLength={160} />
          </Field>
          <Field label="Year of the interview" htmlFor="ie-year">
            <input
              id="ie-year"
              className={inputClass}
              inputMode="numeric"
              value={form.interview_year}
              onChange={(e) => set("interview_year", e.target.value.replace(/\D/g, "").slice(0, 4))}
            />
          </Field>
          <Field label="Board or panel (optional)" htmlFor="ie-board" hint="Only the board's name as announced, no member's personal details.">
            <input id="ie-board" className={inputClass} value={form.board_name} onChange={(e) => set("board_name", e.target.value)} maxLength={160} />
          </Field>
          <Field label="How long did it last? (minutes)" htmlFor="ie-duration">
            <input
              id="ie-duration"
              className={inputClass}
              inputMode="numeric"
              value={form.duration_minutes}
              onChange={(e) => set("duration_minutes", e.target.value.replace(/\D/g, "").slice(0, 3))}
            />
          </Field>
          <Field label="Result" htmlFor="ie-outcome">
            <select id="ie-outcome" className={inputClass} value={form.outcome} onChange={(e) => set("outcome", e.target.value)}>
              {OUTCOMES.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-base font-bold text-slate-900 mb-1">What happened</legend>
        <Field label="Questions you were asked *" htmlFor="ie-questions" hint="One question per line. Approximate wording is fine.">
          <textarea
            id="ie-questions"
            className={`${inputClass} min-h-40`}
            value={form.questions_text}
            onChange={(e) => set("questions_text", e.target.value)}
            required
            maxLength={8000}
            placeholder={"Tell us about yourself.\nWhy do you want to join this service?\nWhat is the difference between..."}
          />
        </Field>
        <Field label="How it went (optional)" htmlFor="ie-experience" hint="The atmosphere, follow-up questions, anything that surprised you.">
          <textarea
            id="ie-experience"
            className={`${inputClass} min-h-28`}
            value={form.experience_text}
            onChange={(e) => set("experience_text", e.target.value)}
            maxLength={8000}
          />
        </Field>
        <Field label="Tips for the next candidate (optional)" htmlFor="ie-tips">
          <textarea id="ie-tips" className={`${inputClass} min-h-20`} value={form.tips_text} onChange={(e) => set("tips_text", e.target.value)} maxLength={3000} />
        </Field>
      </fieldset>

      <fieldset className="space-y-4">
        <legend className="text-base font-bold text-slate-900 mb-1">About you (optional)</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Name to show" htmlFor="ie-name" hint="Leave empty to post as “A candidate”.">
            <input id="ie-name" className={inputClass} value={form.display_name} onChange={(e) => set("display_name", e.target.value)} maxLength={60} />
          </Field>
          <Field label="Email or phone, for our editors only" htmlFor="ie-contact" hint="Never shown on the site. Only used if we have a question.">
            <input id="ie-contact" className={inputClass} value={form.contact} onChange={(e) => set("contact", e.target.value)} maxLength={160} />
          </Field>
        </div>
      </fieldset>

      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={form.website_hp}
        onChange={(e) => set("website_hp", e.target.value)}
      />

      <label className="flex items-start gap-3 text-sm text-slate-700">
        <input
          type="checkbox"
          checked={form.consent}
          onChange={(e) => set("consent", e.target.checked)}
          className="mt-0.5 h-5 w-5 shrink-0 rounded accent-[#10b981]"
        />
        <span>I agree that High Score Paper may edit and publish this experience. I haven&rsquo;t included anyone&rsquo;s personal details.</span>
      </label>

      {siteKey && <div ref={turnstileRef} />}

      {error && (
        <p role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === "sending"}
        className="inline-flex items-center justify-center rounded-full bg-[#111315] hover:bg-[#10b981] disabled:opacity-60 text-white px-6 py-3 text-sm font-semibold transition w-full sm:w-auto"
      >
        {state === "sending" ? "Sending…" : "Send for review"}
      </button>
    </form>
  );
}

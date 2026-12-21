"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, Flag, X } from "lucide-react";
import { useTurnstile } from "@/components/public/useTurnstile";

type ContentType =
  | "notification"
  | "exam"
  | "syllabus"
  | "question_paper"
  | "study_material"
  | "article"
  | "current_affairs"
  | "gk"
  | "other";

const FIELD_OPTIONS: Partial<Record<ContentType, string[]>> = {
  notification: [
    "Last date / closing date",
    "Opening date",
    "Exam date",
    "Eligibility or age limit",
    "Application fee",
    "Vacancies",
    "Salary / pay scale",
    "Official link or PDF",
    "Status (open, closed, cancelled)",
  ],
  exam: ["Eligibility or age limit", "Exam pattern", "Syllabus", "Selection process", "Salary", "Official website"],
  syllabus: ["Missing topic", "Wrong topic", "Marks or weightage", "Outdated syllabus"],
};
const DEFAULT_FIELDS = ["Date or number", "Fact or name", "Link", "Spelling or wording"];

/** "Report incorrect information": a small dialog that sends a correction to the editors. */
export function ReportIssueButton({
  contentType,
  contentId,
  contentTitle,
  variant = "link",
}: {
  contentType: ContentType;
  contentId?: string | null;
  contentTitle: string;
  variant?: "link" | "pill";
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFieldRef = useRef<HTMLSelectElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const fields = FIELD_OPTIONS[contentType] ?? DEFAULT_FIELDS;
  const { ref: turnstileRef, token, enabled: siteKey } = useTurnstile(open && state !== "sent");

  // Escape closes, focus moves into the dialog, page behind doesn't scroll.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstFieldRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  function close() {
    setOpen(false);
    setError(null);
    if (state === "sent") setState("idle");
    triggerRef.current?.focus();
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    setState("sending");
    try {
      const res = await fetch("/api/corrections", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content_type: contentType,
          content_id: contentId ?? null,
          content_title: contentTitle,
          page_path: pathname,
          field: form.get("field"),
          correct_value: form.get("correct_value"),
          source_url: form.get("source_url") || "",
          details: "",
          reporter_contact: form.get("reporter_contact") || "",
          website_hp: form.get("website_hp") || "",
          turnstile_token: token,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setError(json.error ?? "Couldn't send your report. Please try again.");
        setState("idle");
        return;
      }
      setState("sent");
    } catch {
      setError("Couldn't send your report. Check your connection and try again.");
      setState("idle");
    }
  }

  const fieldCls =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#10b981] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20";
  const labelCls = "block text-xs font-semibold text-slate-700 mb-1.5";

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        className={
          variant === "pill"
            ? "inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-red-200 hover:text-red-700 transition"
            : "inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-700 underline-offset-2 hover:underline transition"
        }
      >
        <Flag className="h-3.5 w-3.5" aria-hidden="true" />
        Report incorrect information
      </button>

      {open && (
        <div className="fixed inset-0 z-[70] flex items-end sm:items-center justify-center bg-slate-900/40 p-0 sm:p-4" onClick={close}>
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-md max-h-[92vh] overflow-y-auto rounded-t-[1.25rem] sm:rounded-[1.25rem] bg-white p-6 shadow-xl"
          >
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 id={titleId} className="text-lg font-bold text-slate-900">
                  Report incorrect information
                </h2>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{contentTitle}</p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="rounded-full p-2 -m-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {state === "sent" ? (
              <div className="space-y-4 text-center py-4">
                <CheckCircle2 className="h-10 w-10 text-[#10b981] mx-auto" aria-hidden="true" />
                <p className="text-sm font-semibold text-slate-900">Thanks, we’ve got it.</p>
                <p className="text-sm text-slate-600 leading-relaxed">
                  An editor will check it against the official source. If we change anything, it will show in this
                  page’s update history.
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={onSubmit} className="space-y-4">
                <div>
                  <label htmlFor={`${titleId}-field`} className={labelCls}>
                    What’s wrong? <span className="text-red-600">*</span>
                  </label>
                  <select ref={firstFieldRef} id={`${titleId}-field`} name="field" required defaultValue="" className={fieldCls}>
                    <option value="" disabled>
                      Choose one
                    </option>
                    {fields.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                    <option value="Something else">Something else</option>
                  </select>
                </div>
                <div>
                  <label htmlFor={`${titleId}-correct`} className={labelCls}>
                    What should it say? <span className="text-red-600">*</span>
                  </label>
                  <textarea
                    id={`${titleId}-correct`}
                    name="correct_value"
                    required
                    rows={3}
                    maxLength={1000}
                    placeholder="For example: the last date was extended to 15 January 2027."
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label htmlFor={`${titleId}-source`} className={labelCls}>
                    Official source link <span className="font-normal text-slate-400">(optional, helps us fix it faster)</span>
                  </label>
                  <input
                    id={`${titleId}-source`}
                    name="source_url"
                    type="url"
                    inputMode="url"
                    placeholder="https://"
                    className={fieldCls}
                  />
                </div>
                <div>
                  <label htmlFor={`${titleId}-contact`} className={labelCls}>
                    Email or phone <span className="font-normal text-slate-400">(optional, only if we need to ask you)</span>
                  </label>
                  <input id={`${titleId}-contact`} name="reporter_contact" maxLength={160} className={fieldCls} />
                </div>
                {/* Hidden from people; bots fill it in. */}
                <input type="text" name="website_hp" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                {siteKey && <div ref={turnstileRef} />}

                {error && (
                  <p role="alert" className="text-sm font-medium text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="w-full rounded-full bg-[#111315] hover:bg-[#10b981] disabled:opacity-60 text-white px-5 py-3 text-sm font-semibold transition"
                >
                  {state === "sending" ? "Sending…" : "Send report"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

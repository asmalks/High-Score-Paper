"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { INDIA_STATES } from "@/lib/constants/india-geography";
import { CheckCircle2, ArrowRight, ShieldCheck } from "lucide-react";
import { useTurnstile } from "@/components/public/useTurnstile";

interface LeadCaptureFormProps {
  campaignId?: string | null;
  heading?: string;
  subheading?: string;
  ctaLabel?: string;
  defaultExam?: string;
  compact?: boolean;
}

export function LeadCaptureForm({
  campaignId = null,
  heading = "Talk to an Exam Mentor",
  subheading = "Get structured preparation guidance, syllabus clarity, and coaching details for your target government exam.",
  ctaLabel = "Request Free Guidance",
  defaultExam = "",
  compact = false,
}: LeadCaptureFormProps) {
  const pathname = usePathname();
  const [started, setStarted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { ref: turnstileRef, token, enabled: botCheck } = useTurnstile(!submitted);

  const [form, setForm] = useState({
    name: "",
    mobile_number: "",
    email: "",
    target_exam_text: defaultExam,
    qualification: "",
    state_name: "",
    preferred_language: "English",
    preparation_stage: "Beginner",
    message: "",
    consent_given: false,
    website_hp: "",
  });

  function trackEvent(eventName: string, params: Record<string, string>) {
    if (typeof window !== "undefined") {
      const w = window as unknown as { gtag?: (...args: unknown[]) => void };
      if (typeof w.gtag === "function") {
        w.gtag("event", eventName, params);
      }
    }
  }

  function handleFirstInteraction() {
    if (!started) {
      setStarted(true);
      trackEvent("lead_form_start", { source_page: pathname || "/" });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          campaign_id: campaignId,
          source_page: pathname || "/",
          turnstile_token: token,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Unable to submit request. Please check your entries.");
        setSubmitting(false);
        return;
      }

      setSubmitted(true);
      trackEvent("lead_form_submit", {
        source_page: pathname || "/",
        target_exam: form.target_exam_text,
      });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/90 p-8 text-center space-y-2.5">
        <CheckCircle2 className="h-9 w-9 text-emerald-600 mx-auto" />
        <h3 className="text-lg font-bold text-slate-900">Request Received</h3>
        <p className="text-sm text-slate-600">
          Our academic guidance team will contact you regarding <strong>{form.target_exam_text}</strong>.
        </p>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-xl border border-slate-200 bg-[#f8fafc] focus:bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10b981] focus:outline-none focus:ring-4 focus:ring-[#10b981]/10 transition";

  return (
    <div className="bento-card p-7 sm:p-8 space-y-5">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 px-3 py-1 text-[11px] font-semibold text-emerald-800">
          <ShieldCheck className="h-3.5 w-3.5" /> Free Academic Consultation
        </div>
        <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">{heading}</h3>
        <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">{subheading}</p>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">{error}</div>
      )}

      <form onSubmit={handleSubmit} onFocus={handleFirstInteraction} className="space-y-3.5">
        <input
          type="text"
          name="website_hp"
          value={form.website_hp}
          onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
          tabIndex={-1}
          autoComplete="off"
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Full Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Your name"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Mobile Number *</label>
            <input
              type="tel"
              required
              pattern="[6-9][0-9]{9}"
              value={form.mobile_number}
              onChange={(e) => setForm({ ...form, mobile_number: e.target.value })}
              placeholder="10-digit mobile number"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Target Examination *</label>
            <input
              type="text"
              required
              value={form.target_exam_text}
              onChange={(e) => setForm({ ...form, target_exam_text: e.target.value })}
              placeholder="e.g., SSC CGL, UPSC CSE, Kerala PSC"
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">Email (optional)</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="name@domain.com"
              className={inputCls}
            />
          </div>
        </div>

        {!compact && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Qualification</label>
              <select
                value={form.qualification}
                onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                className={inputCls}
              >
                <option value="">Select</option>
                <option value="10th Pass">10th Pass</option>
                <option value="12th Pass">12th Pass</option>
                <option value="Diploma / ITI">Diploma / ITI</option>
                <option value="Graduate">Graduate</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">State</label>
              <select
                value={form.state_name}
                onChange={(e) => setForm({ ...form, state_name: e.target.value })}
                className={inputCls}
              >
                <option value="">Select State</option>
                {INDIA_STATES.map((s) => (
                  <option key={s.slug} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">Preparation Stage</label>
              <select
                value={form.preparation_stage}
                onChange={(e) => setForm({ ...form, preparation_stage: e.target.value })}
                className={inputCls}
              >
                <option value="Beginner">Just Starting</option>
                <option value="Intermediate">Preparing (6+ months)</option>
                <option value="Attempted Before">Attempted Exam Before</option>
              </select>
            </div>
          </div>
        )}

        <label className="flex items-start gap-2.5 text-xs text-slate-600 pt-1 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={form.consent_given}
            onChange={(e) => setForm({ ...form, consent_given: e.target.checked })}
            className="mt-0.5 rounded border-slate-300"
          />
          <span>
            I consent to receive educational guidance, course details, and updates from the team.
          </span>
        </label>

        {botCheck && <div ref={turnstileRef} />}
        <button
          type="submit"
          disabled={submitting || (botCheck && !token)}
          className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white font-semibold py-3 px-6 text-sm transition cursor-pointer disabled:opacity-60"
        >
          {submitting ? "Submitting..." : ctaLabel}
          <ArrowRight className="h-4 w-4" />
        </button>
      </form>
    </div>
  );
}

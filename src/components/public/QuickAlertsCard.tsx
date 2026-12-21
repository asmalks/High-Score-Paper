"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { useTurnstile } from "@/components/public/useTurnstile";

export function QuickAlertsCard() {
  const pathname = usePathname();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [exam, setExam] = useState("");
  const [email, setEmail] = useState("");
  // Consent is opt-in: never pre-ticked.
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { ref: turnstileRef, token, enabled: botCheck } = useTurnstile(!done);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          mobile_number: mobile.trim(),
          email: email.trim() || undefined,
          target_exam_text: exam.trim(),
          source_page: pathname || "/",
          consent_given: consent,
          website_hp: honeypot,
          turnstile_token: token,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Please enter a valid 10-digit mobile number and target exam.");
        setSubmitting(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Unable to subscribe right now. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="alerts"
      className="rounded-3xl bg-[#ecfdf5] border border-emerald-200/70 p-8 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
    >
      <div className="lg:col-span-5 space-y-2.5">
        <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#059669]">
          Exam updates
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
          Tell us which exam you&rsquo;re preparing for
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Leave your target exam and mobile number and our team will contact you with its dates and preparation guidance. No spam.
        </p>
      </div>

      <div className="lg:col-span-7">
        {done ? (
          <div className="rounded-2xl bg-white p-6 border border-emerald-200 text-center space-y-2">
            <CheckCircle2 className="h-8 w-8 text-[#10b981] mx-auto" />
            <div className="text-sm font-bold text-slate-900">Thanks, we&rsquo;ve got it</div>
            <p className="text-xs text-slate-500">
              We have recorded your preference for <strong>{exam}</strong>.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              name="website_hp"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              className="hidden"
              aria-hidden="true"
            />
            {error && (
              <div className="rounded-xl bg-white border border-red-200 px-3.5 py-2 text-xs text-red-700">
                {error}
              </div>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                aria-label="Your full name"
                className="h-12 rounded-full border border-slate-200 bg-white px-5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10b981] focus:outline-none"
              />
              <input
                type="tel"
                required
                pattern="[6-9][0-9]{9}"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="10-digit WhatsApp / Mobile"
                aria-label="10-digit mobile number"
                className="h-12 rounded-full border border-slate-200 bg-white px-5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10b981] focus:outline-none"
              />
              <input
                type="text"
                required
                minLength={2}
                value={exam}
                onChange={(e) => setExam(e.target.value)}
                placeholder="Target exam (e.g. SSC CGL, UPSC, KPSC)"
                aria-label="Target examination"
                className="h-12 rounded-full border border-slate-200 bg-white px-5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10b981] focus:outline-none"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address (optional)"
                aria-label="Email address"
                className="h-12 rounded-full border border-slate-200 bg-white px-5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#10b981] focus:outline-none"
              />
            </div>

            {botCheck && <div ref={turnstileRef} />}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 pl-2 cursor-pointer">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="rounded border-slate-300"
                />
                <span>I consent to receive exam updates &amp; guidance. Free, unsubscribe anytime.</span>
              </label>

              <button
                type="submit"
                disabled={submitting || (botCheck && !token)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-7 py-3 text-xs sm:text-sm font-semibold transition cursor-pointer shrink-0 disabled:opacity-60"
              >
                {submitting ? "Saving..." : "Send"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}

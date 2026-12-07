import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass } from "lucide-react";

interface PromoBannerProps {
  title?: string;
  subtitle?: string | null;
  primaryLabel?: string;
  primaryUrl?: string;
  secondaryLabel?: string | null;
  secondaryUrl?: string | null;
}

export function PromoBanner({
  title = "Start Your Structured Exam Preparation Today",
  subtitle = "Explore verified preparation batches, topic-wise notes, and direct mentorship tailored to your target exam.",
  primaryLabel = "Explore Courses",
  primaryUrl = "/courses",
  secondaryLabel = "Talk to a Mentor",
  secondaryUrl = "/contact",
}: PromoBannerProps) {
  const tracks = [
    { label: "UPSC & Central Civil", badge: "Prelims + Mains" },
    { label: "SSC & Railway Boards", badge: "PYQs + Notes" },
    { label: "28 State PSC Portals", badge: "Regional" },
    { label: "1-on-1 Study Roadmap", badge: "Free Guidance" },
  ];

  return (
    <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#16a34a] via-[#10b981] to-[#059669] text-white p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center shadow-[0_24px_60px_-20px_rgba(16,185,129,0.4)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -bottom-12 h-72 w-72 rounded-full bg-white/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/3 -top-20 h-48 w-48 rounded-full bg-white/[0.07]"
      />

      <div className="lg:col-span-7 relative space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-emerald-50">
          <Compass className="h-3.5 w-3.5" /> Guided Study Plan
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
          {title}
        </h2>
        {subtitle && (
          <p className="text-sm text-emerald-50/90 leading-relaxed max-w-xl">{subtitle}</p>
        )}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            href={primaryUrl}
            className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-slate-900 text-white px-6 py-2.5 text-xs sm:text-sm font-semibold transition shadow-sm"
          >
            {primaryLabel}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {secondaryLabel && secondaryUrl && (
            <Link
              href={secondaryUrl}
              className="inline-flex items-center gap-2 rounded-full bg-white text-slate-900 hover:bg-emerald-50 px-6 py-2.5 text-xs sm:text-sm font-semibold transition"
            >
              {secondaryLabel}
            </Link>
          )}
        </div>
      </div>

      {/* WhatsForm-inspired Stacked Crisp White Track Pills on Right */}
      <div className="lg:col-span-5 relative space-y-2.5">
        {tracks.map((track) => (
          <Link
            key={track.label}
            href="/contact"
            className="flex items-center justify-between rounded-2xl bg-white/95 hover:bg-white text-slate-900 px-4 py-3 shadow-sm transition group"
          >
            <span className="inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold">
              <CheckCircle2 className="h-4 w-4 text-[#10b981] shrink-0" />
              {track.label}
            </span>
            <span className="rounded-full bg-[#ecfdf5] text-[#059669] px-2.5 py-0.5 text-[11px] font-semibold">
              {track.badge}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

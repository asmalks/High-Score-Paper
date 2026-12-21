"use client";

import { getLiveStatus } from "@/lib/notifications/status";
import { useState, useMemo } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { NotificationCard, type NotificationCardData } from "@/components/public/NotificationCard";

type FilterTab = "all" | "central" | "state" | "open";
type QualFilter = "all" | "10th" | "12th" | "graduate";

export function LatestNotificationsBoard({
  items,
  title,
  subtitle,
}: {
  items: NotificationCardData[];
  title: string;
  subtitle: string;
}) {
  const [tab, setTab] = useState<FilterTab>("all");
  const [qual, setQual] = useState<QualFilter>("all");

  const filtered = useMemo(() => {
    return items
      .filter((n) => {
        if (tab === "central" && n.jurisdiction_level !== "central") return false;
        if (tab === "state" && n.jurisdiction_level !== "state" && n.jurisdiction_level !== "ut") return false;
        if (tab === "open" && getLiveStatus(n) !== "application_open") return false;

        if (qual !== "all") {
          const qs = (n.qualification_summary || "").toLowerCase();
          if (qual === "10th" && !qs.includes("10")) return false;
          if (qual === "12th" && !qs.includes("12")) return false;
          if (qual === "graduate" && !qs.includes("grad")) return false;
        }
        return true;
      })
      .slice(0, 6);
  }, [items, tab, qual]);

  const tabs: { key: FilterTab; label: string }[] = [
    { key: "all", label: "All Latest" },
    { key: "central", label: "Central Govt" },
    { key: "state", label: "State & UT" },
    { key: "open", label: "Open Now" },
  ];

  const quals: { key: QualFilter; label: string }[] = [
    { key: "10th", label: "10th Pass" },
    { key: "12th", label: "12th Pass" },
    { key: "graduate", label: "Graduate" },
  ];

  return (
    <section className="space-y-10">
      <div className="text-center max-w-4xl mx-auto space-y-3">
        <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
          Recruitment Updates
        </span>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{title}</h2>
        <p className="text-sm text-slate-500">{subtitle}</p>

        <div className="pt-3 flex flex-wrap items-center justify-center gap-2">
          {tabs.map((t) => {
            const active = tab === t.key;
            return (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? "bg-[#111315] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-[#059669]"
                }`}
              >
                {t.label}
              </button>
            );
          })}

          <span aria-hidden="true" className="hidden sm:inline-block h-5 w-px bg-slate-200 mx-1 shrink-0" />

          {quals.map((q) => {
            const active = qual === q.key;
            return (
              <button
                key={q.key}
                type="button"
                onClick={() => setQual(active ? "all" : q.key)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? "bg-[#10b981] text-white font-semibold"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-[#059669]"
                }`}
              >
                {q.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bento-card p-10 text-center space-y-2 max-w-xl mx-auto">
          <p className="text-sm font-semibold text-slate-700">No notifications match this filter right now.</p>
          <p className="text-xs text-slate-500">
            Clear the eligibility filter or{" "}
            <button
              type="button"
              onClick={() => {
                setTab("all");
                setQual("all");
              }}
              className="text-[#059669] font-semibold underline cursor-pointer"
            >
              reset filters
            </button>
            .
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item) => (
            <NotificationCard key={item.id} item={item} />
          ))}
        </div>
      )}

      <div className="text-center">
        <Link
          href="/notifications"
          className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-slate-300 px-6 py-2.5 text-xs font-semibold text-slate-800 transition"
        >
          View All Notifications <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ExternalLink, Flag, PencilLine } from "lucide-react";
import type { CorrectionReportRow } from "@/lib/data/correction-reports";

type Status = CorrectionReportRow["status"];
const STATUS_LABEL: Record<Status, string> = {
  new: "New",
  reviewing: "Reviewing",
  fixed: "Fixed",
  rejected: "Not a mistake",
};
const STATUS_STYLE: Record<Status, string> = {
  new: "bg-red-50 text-red-700 border-red-200/80",
  reviewing: "bg-amber-50 text-amber-800 border-amber-200/80",
  fixed: "bg-emerald-50 text-emerald-800 border-emerald-200/80",
  rejected: "bg-slate-100 text-slate-600 border-slate-200/80",
};
const TABS: Array<Status | "all"> = ["new", "reviewing", "fixed", "rejected", "all"];

const EDIT_PATH: Record<string, (id: string) => string> = {
  notification: (id) => `/admin/notifications/${id}/edit`,
};

function formatWhen(iso: string) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

export function CorrectionsManagerClient({ initialReports }: { initialReports: CorrectionReportRow[] }) {
  const [reports, setReports] = useState(initialReports);
  const [tab, setTab] = useState<Status | "all">("new");
  const [savingId, setSavingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: reports.length };
    for (const r of reports) c[r.status] = (c[r.status] ?? 0) + 1;
    return c;
  }, [reports]);

  const visible = tab === "all" ? reports : reports.filter((r) => r.status === tab);

  async function review(id: string, status: Status, adminNote: string) {
    setSavingId(id);
    setError(null);
    try {
      const res = await fetch(`/api/admin/corrections/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status, admin_note: adminNote }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(json.error ?? "Couldn't save the change.");
        return;
      }
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status, admin_note: adminNote || null, resolved_at: json.resolved_at } : r))
      );
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
          <Flag className="h-6 w-6 text-red-600" aria-hidden="true" /> Error reports
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Mistakes reported by visitors. Check each against the official source, fix the page, then mark it fixed. Add
          the change to the page’s update history so readers can see it.
        </p>
      </div>

      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Report status">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              tab === t ? "bg-[#111315] border-[#111315] text-white" : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300"
            }`}
          >
            {t === "all" ? "All" : STATUS_LABEL[t]}
            <span className={`tabular-nums rounded-full px-1.5 text-[10px] font-bold ${tab === t ? "bg-white/15" : "bg-slate-100 text-slate-500"}`}>
              {counts[t] ?? 0}
            </span>
          </button>
        ))}
      </div>

      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      {visible.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          No reports here.
        </div>
      ) : (
        <ul className="space-y-3">
          {visible.map((r) => (
            <ReportCard key={r.id} report={r} saving={savingId === r.id} onReview={review} />
          ))}
        </ul>
      )}
    </div>
  );
}

function ReportCard({
  report: r,
  saving,
  onReview,
}: {
  report: CorrectionReportRow;
  saving: boolean;
  onReview: (id: string, status: Status, note: string) => void;
}) {
  const [status, setStatus] = useState<Status>(r.status);
  const [note, setNote] = useState(r.admin_note ?? "");
  const editPath = r.content_id && EDIT_PATH[r.content_type]?.(r.content_id);
  const dirty = status !== r.status || note !== (r.admin_note ?? "");

  return (
    <li className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className={`rounded-full border px-2 py-0.5 font-semibold ${STATUS_STYLE[r.status]}`}>{STATUS_LABEL[r.status]}</span>
            <span className="font-semibold uppercase tracking-wider text-slate-400">{r.content_type.replace("_", " ")}</span>
            <span className="text-slate-400">{formatWhen(r.created_at)}</span>
          </div>
          <p className="font-bold text-slate-900">{r.content_title}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={r.page_path}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300"
          >
            View page <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          {editPath && (
            <Link
              href={editPath}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-3 py-1.5 text-xs font-semibold transition"
            >
              <PencilLine className="h-3.5 w-3.5" aria-hidden="true" /> Edit content
            </Link>
          )}
        </div>
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-x-4 gap-y-2 text-sm">
        <dt className="font-semibold text-slate-500">What’s wrong</dt>
        <dd className="text-slate-900">{r.field}</dd>
        <dt className="font-semibold text-slate-500">Should say</dt>
        <dd className="text-slate-900 whitespace-pre-line">{r.correct_value}</dd>
        {r.source_url && (
          <>
            <dt className="font-semibold text-slate-500">Source given</dt>
            <dd className="break-all">
              <a href={r.source_url} target="_blank" rel="noopener noreferrer nofollow" className="text-[#059669] hover:underline">
                {r.source_url}
              </a>
            </dd>
          </>
        )}
        {r.reporter_contact && (
          <>
            <dt className="font-semibold text-slate-500">Reporter contact</dt>
            <dd className="text-slate-900">{r.reporter_contact}</dd>
          </>
        )}
      </dl>

      <div className="flex flex-col sm:flex-row gap-2 sm:items-center border-t border-slate-100 pt-4">
        <label className="sr-only" htmlFor={`status-${r.id}`}>
          Status
        </label>
        <select
          id={`status-${r.id}`}
          value={status}
          onChange={(e) => setStatus(e.target.value as Status)}
          className="rounded-full border border-slate-200 px-3 py-2 text-xs font-semibold"
        >
          {(Object.keys(STATUS_LABEL) as Status[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor={`note-${r.id}`}>
          Internal note
        </label>
        <input
          id={`note-${r.id}`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={1000}
          placeholder="Internal note (what you checked or changed)"
          className="flex-1 rounded-full border border-slate-200 px-4 py-2 text-xs"
        />
        <button
          type="button"
          disabled={!dirty || saving}
          onClick={() => onReview(r.id, status, note)}
          className="rounded-full bg-[#111315] hover:bg-[#10b981] disabled:opacity-40 text-white px-4 py-2 text-xs font-semibold transition"
        >
          {saving ? "Saving…" : "Save"}
        </button>
      </div>
    </li>
  );
}

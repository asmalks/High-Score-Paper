"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, ChevronDown } from "lucide-react";

interface ScheduleRow {
  id: string;
  title: string;
  slug: string;
  basis: "result" | "last_date" | "published";
  due_date: string;
  archive_hold_until: string | null;
  archived_at: string | null;
}

const BASIS_LABEL: Record<ScheduleRow["basis"], string> = {
  result: "90 days after the result",
  last_date: "180 days after the last date",
  published: "180 days after publishing",
};

function formatDate(iso: string): string {
  return new Date(`${iso.slice(0, 10)}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

/**
 * Closed notifications archive themselves (migration 0015): 90 days after the result,
 * otherwise 180 days after the last known date. Editors see what is coming up and can keep one live.
 */
export function ArchiveSchedulePanel({ onChanged }: { onChanged?: () => void }) {
  const [upcoming, setUpcoming] = useState<ScheduleRow[]>([]);
  const [recent, setRecent] = useState<ScheduleRow[]>([]);
  const [keepDays, setKeepDays] = useState(90);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/notifications/archive-schedule");
    if (!res.ok) return;
    const json = await res.json();
    setUpcoming(json.upcoming ?? []);
    setRecent(json.recent ?? []);
    if (json.keepDays) setKeepDays(json.keepDays);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function keep(row: ScheduleRow) {
    setBusyId(row.id);
    setMessage(null);
    const res = await fetch("/api/admin/notifications/archive-schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: row.id, action: "keep" }),
    });
    const json = await res.json().catch(() => ({}));
    setBusyId(null);
    if (res.ok) {
      setMessage(`"${row.title}" stays live until ${formatDate(json.archive_hold_until)}.`);
      await load();
      onChanged?.();
    } else {
      setMessage(json.error ?? "Couldn't change archiving.");
    }
  }

  const total = upcoming.length + recent.length;

  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer"
      >
        <span className="flex items-center gap-2.5">
          <Archive className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="text-sm font-semibold text-slate-900">Archiving soon</span>
          <span className="text-xs text-slate-500">
            {upcoming.length} in the next 30 days · {recent.length} archived in the last 30 days
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="border-t border-slate-100 px-4 py-3 space-y-3 text-sm">
          <p className="text-xs text-slate-500">
            Closed notifications archive automatically every night: 90 days after the result, otherwise 180 days after the last known
            date. Archived pages stay readable with a &ldquo;finished&rdquo; notice but leave the lists, search and sitemap.
            &ldquo;Keep {keepDays} more days&rdquo; holds one live, or brings back one that was archived automatically.
          </p>
          {message && <div className="rounded-lg bg-blue-50 border border-blue-200 p-2.5 text-xs text-blue-900">{message}</div>}
          {total === 0 ? (
            <p className="text-xs text-slate-500">Nothing is due to archive in the next 30 days.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {[...upcoming, ...recent].map((row) => (
                <li key={row.id} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                  <div className="min-w-0">
                    <a href={`/notifications/${row.slug}`} target="_blank" rel="noreferrer" className="font-medium text-slate-900 hover:underline">
                      {row.title}
                    </a>
                    <div className="text-xs text-slate-500">
                      {row.archived_at
                        ? `Archived ${formatDate(row.archived_at)}`
                        : `Archives ${formatDate(row.due_date)}`}{" "}
                      · {row.archive_hold_until ? `held until ${formatDate(row.archive_hold_until)}` : BASIS_LABEL[row.basis]}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => keep(row)}
                    disabled={busyId === row.id}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 cursor-pointer"
                  >
                    {busyId === row.id ? "Saving..." : row.archived_at ? `Bring back for ${keepDays} days` : `Keep ${keepDays} more days`}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, ExternalLink, FileText, PencilLine, ShieldCheck, Sparkles } from "lucide-react";
import { NOTIFICATION_FIELDS, TABLE_SECTIONS, type TableKey } from "@/lib/intake/notification-format";
import { TablePreview } from "@/components/admin/intake/IntakeImportClient";

type Row = Record<string, unknown>;
interface CheckItem {
  key: string;
  label: string;
  kind: "field" | "table";
}

function show(v: unknown): string {
  return v === null || v === undefined || v === "" ? "—" : String(v);
}

function formatWhen(iso: unknown) {
  return new Date(String(iso)).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });
}

export function IntakeVerifyClient({
  notification: n,
  tables,
  checks,
  justCreated,
}: {
  notification: Row;
  tables: Record<TableKey, Row[]>;
  checks: CheckItem[];
  justCreated: boolean;
}) {
  const router = useRouter();
  const [ticks, setTicks] = useState<Record<string, boolean>>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Row | null>(null);

  const pdf = typeof n.official_notification_pdf_url === "string" && n.official_notification_pdf_url ? n.official_notification_pdf_url : null;
  const ticked = checks.filter((c) => ticks[c.key]).length;
  const ready = Boolean(pdf) && ticked === checks.length;
  const isPublished = n.publication_status === "published";
  const otherFields = NOTIFICATION_FIELDS.filter((f) => !checks.some((c) => c.key === f.key) && !["place", "job_category"].includes(f.key));

  async function publish() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/intake/verify/${n.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticks }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setError(json.error ?? "Couldn't publish.");
      setDone(json.item);
      router.refresh();
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 text-center space-y-4">
        <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h1 className="text-xl font-bold text-slate-900">{isPublished ? "Check recorded" : "Published"}</h1>
        <p className="text-sm text-slate-600">
          <strong>{String(done.title)}</strong> is live, marked as checked against the official notification on {formatWhen(done.last_verified_at)}.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <a
            href={`/notifications/${String(done.slug)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition"
          >
            View the page <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
          <Link href="/admin/intake" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-300">
            Back to the board
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <Link href="/admin/intake" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Content intake
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Check against the official PDF</h1>
        <p className="mt-1 text-sm text-slate-600 font-semibold">{String(n.title)}</p>
        <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold">
          {n.drafted_with_ai === true && (
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-50 text-violet-800 border border-violet-200/70 px-2.5 py-0.5">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> Drafted from an AI reply
            </span>
          )}
          <span className="rounded-full bg-slate-100 text-slate-700 px-2.5 py-0.5">{isPublished ? "Published" : "Draft"}</span>
          {Boolean(n.last_verified_at) && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200/70 px-2.5 py-0.5">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Last checked {formatWhen(n.last_verified_at)}
              {n.verified_by_name ? ` by ${String(n.verified_by_name)}` : ""}
            </span>
          )}
        </div>
        {justCreated && (
          <p className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200/70 px-3 py-2 text-sm text-emerald-900">
            Draft saved. Now open the PDF and tick each detail once you’ve seen it there. If something is wrong, fix it in the editor and come back.
          </p>
        )}
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <section aria-label="Official notification PDF" className="lg:sticky lg:top-4 lg:self-start space-y-2">
          {pdf ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                  <FileText className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Official notification
                </p>
                <a href={pdf} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-[#059669] hover:underline">
                  Open in a new tab <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
              <iframe src={pdf} title="Official notification PDF" className="h-[45vh] lg:h-[78vh] w-full rounded-2xl border border-slate-200 bg-slate-50" />
              <p className="text-[11px] text-slate-500">Some government sites don’t allow their PDF to show inside another page. If it’s blank, open it in a new tab.</p>
            </>
          ) : (
            <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 space-y-3">
              <p className="text-sm font-bold text-red-800">No official PDF link</p>
              <p className="text-sm text-red-800">Nothing can be checked, or published, without the official notification. Add its link in the editor.</p>
              <Link
                href={`/admin/notifications/${String(n.id)}/edit`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition"
              >
                <PencilLine className="h-4 w-4" aria-hidden="true" /> Add the PDF link
              </Link>
            </div>
          )}
        </section>

        <section aria-labelledby="checks-heading" className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 id="checks-heading" className="text-base font-bold text-slate-900">
                Tick what matches the PDF
              </h2>
              <p className="text-sm font-semibold tabular-nums text-slate-600" aria-live="polite">
                {ticked} of {checks.length}
              </p>
            </div>
            <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden" aria-hidden="true">
              <div className="h-full bg-emerald-500 transition-all" style={{ width: `${checks.length ? (ticked / checks.length) * 100 : 0}%` }} />
            </div>

            <ul className="space-y-2">
              {checks.map((c) => {
                const tableKey = c.kind === "table" ? (c.key.replace("table:", "") as TableKey) : null;
                return (
                  <li key={c.key} className={`rounded-xl border p-3 transition ${ticks[c.key] ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200"}`}>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(ticks[c.key])}
                        onChange={(e) => setTicks((t) => ({ ...t, [c.key]: e.target.checked }))}
                        className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">{c.label}</span>
                        {c.kind === "field" ? (
                          <span className="block text-sm text-slate-900 break-words">{show(n[c.key])}</span>
                        ) : (
                          <span className="block text-xs text-slate-500">All rows below match the PDF</span>
                        )}
                      </span>
                    </label>
                    {tableKey && (
                      <div className="mt-2">
                        <TablePreview tableKey={tableKey} rows={tables[tableKey]} />
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            {error && (
              <p role="alert" className="text-sm font-medium text-red-700">
                {error}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                disabled={!ready || busy}
                onClick={publish}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-40 disabled:hover:bg-[#111315]"
              >
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {busy ? "Publishing…" : isPublished ? "Record the check" : "Publish"}
              </button>
              <Link
                href={`/admin/notifications/${String(n.id)}/edit`}
                className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:border-emerald-300"
              >
                <PencilLine className="h-4 w-4" aria-hidden="true" /> Something’s wrong: edit
              </Link>
              {!ready && pdf && <p className="w-full text-xs text-slate-500">Publish unlocks when every item is ticked.</p>}
            </div>
          </div>

          <details className="rounded-2xl border border-slate-200 bg-white p-5">
            <summary className="cursor-pointer text-sm font-bold text-slate-900">Other details (no tick needed)</summary>
            <dl className="mt-3 grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-x-4 gap-y-2 text-sm">
              {otherFields.map((f) => (
                <div key={f.key} className="contents">
                  <dt className="font-semibold text-slate-500">{f.label}</dt>
                  <dd className="text-slate-900 break-words">{show(n[f.key])}</dd>
                </div>
              ))}
            </dl>
            {(Object.keys(TABLE_SECTIONS) as TableKey[])
              .filter((k) => tables[k].length && !checks.some((c) => c.key === `table:${k}`))
              .map((k) => (
                <div key={k} className="mt-3">
                  <h3 className="mb-1 text-xs font-bold uppercase tracking-wider text-slate-500">{TABLE_SECTIONS[k].title}</h3>
                  <TablePreview tableKey={k} rows={tables[k]} />
                </div>
              ))}
          </details>
        </section>
      </div>
    </div>
  );
}

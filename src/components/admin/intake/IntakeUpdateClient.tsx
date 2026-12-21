"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, ArrowRight, ExternalLink, RefreshCw, ShieldCheck } from "lucide-react";
import { MessageList, PromptStep } from "@/components/admin/intake/IntakeImportClient";

type Row = Record<string, unknown>;
interface FieldChange {
  key: string;
  label: string;
  kind: "field" | "table";
  before: string;
  after: string;
  critical: boolean;
}

export function IntakeUpdateClient({ notification: n }: { notification: Row }) {
  const [text, setText] = useState("");
  const [changes, setChanges] = useState<FieldChange[] | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [warnings, setWarnings] = useState<string[]>([]);
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const [reason, setReason] = useState("");
  const [corrigendum, setCorrigendum] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<Row | null>(null);

  async function send(apply: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/intake/update/${n.id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          apply,
          accepted: Object.keys(accepted).filter((k) => accepted[k]),
          reason,
          corrigendum_url: corrigendum || null,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (apply && res.ok) return setDone(json.item);
      if (!res.ok) return setError(json.error ?? "Something went wrong.");
      setErrors(json.errors ?? []);
      setWarnings(json.warnings ?? []);
      setChanges(json.changes ?? []);
      // Start with nothing selected: each change is a conscious "yes, the PDF says this".
      setAccepted({});
    } finally {
      setBusy(false);
    }
  }

  const chosen = changes?.filter((c) => accepted[c.key]) ?? [];

  if (done) {
    return (
      <div className="max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 text-center space-y-4">
        <ShieldCheck className="mx-auto h-10 w-10 text-emerald-600" aria-hidden="true" />
        <h1 className="text-xl font-bold text-slate-900">Updated</h1>
        <p className="text-sm text-slate-600">
          {chosen.length} change{chosen.length === 1 ? "" : "s"} saved and added to the page’s public update history.
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          {done.publication_status === "published" && (
            <a
              href={`/notifications/${String(done.slug)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition"
            >
              View the page <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
          )}
          <Link href="/admin/intake" className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-300">
            Back to the board
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/intake" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Content intake
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 flex items-center gap-2">
          <RefreshCw className="h-6 w-6 text-emerald-600" aria-hidden="true" /> Update from source
        </h1>
        <p className="mt-1 text-sm font-semibold text-slate-700">{String(n.title)}</p>
        <p className="text-sm text-slate-500 mt-1">
          For a corrigendum, an extended last date or a revised vacancy count. You’ll see each change side by side and choose what to
          apply. Candidates see the reason in the page’s update history.
        </p>
      </div>

      <PromptStep
        number={1}
        intro={
          <p>
            Same prompt as before. Attach the <strong>corrigendum or updated notice</strong> (and the original notification if the
            corrigendum only lists changes).
          </p>
        }
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">2</span>
          Paste the new reply
        </h2>
        <label htmlFor="update-reply" className="sr-only">
          New AI reply
        </label>
        <textarea
          id="update-reply"
          rows={10}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setChanges(null);
          }}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        <button
          type="button"
          disabled={busy || text.trim().length < 20}
          onClick={() => send(false)}
          className="rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-40"
        >
          {busy && !changes ? "Comparing…" : "Compare with what’s live"}
        </button>
        {!changes && error && (
          <p role="alert" className="text-sm font-medium text-red-700">
            {error}
          </p>
        )}
      </section>

      {changes && (
        <section aria-labelledby="changes-heading" className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 id="changes-heading" className="text-base font-bold text-slate-900">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">3</span>
            What changed
          </h2>
          <MessageList errors={errors} warnings={warnings} />

          {changes.length === 0 && errors.length === 0 ? (
            <p className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">
              No differences. The live page already matches this reply.
            </p>
          ) : (
            <ul className="space-y-2">
              {changes.map((c) => (
                <li key={c.key} className={`rounded-xl border p-3 ${accepted[c.key] ? "border-emerald-200 bg-emerald-50/50" : "border-slate-200"}`}>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={Boolean(accepted[c.key])}
                      onChange={(e) => setAccepted((a) => ({ ...a, [c.key]: e.target.checked }))}
                      className="mt-0.5 h-5 w-5 shrink-0 accent-emerald-600"
                    />
                    <span className="min-w-0 flex-1 space-y-1.5">
                      <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                        {c.label}
                        {c.critical && <span className="ml-1.5 rounded bg-amber-100 px-1 text-[10px] text-amber-900">key detail</span>}
                      </span>
                      <span className="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-start gap-2 text-sm">
                        <span className="rounded-lg bg-red-50 px-2 py-1 text-red-900 line-through decoration-red-300 whitespace-pre-line break-words">{c.before}</span>
                        <ArrowRight className="hidden sm:block h-4 w-4 mt-1.5 text-slate-400" aria-label="becomes" />
                        <span className="rounded-lg bg-emerald-50 px-2 py-1 text-emerald-900 font-semibold whitespace-pre-line break-words">{c.after}</span>
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          )}

          {changes.length > 0 && (
            <div className="grid gap-3 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">Tick only the changes you’ve seen in the official corrigendum or notice.</p>
              <label className="text-xs font-semibold text-slate-600 space-y-1">
                <span>Reason candidates will see</span>
                <input
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Last date extended to 31 Dec 2026 by corrigendum dated 18 Dec 2026"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              <label className="text-xs font-semibold text-slate-600 space-y-1">
                <span>Official corrigendum link (if there is one)</span>
                <input
                  type="url"
                  value={corrigendum}
                  onChange={(e) => setCorrigendum(e.target.value)}
                  placeholder="https://"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
                />
              </label>
              {error && (
                <p role="alert" className="text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
              <div>
                <button
                  type="button"
                  disabled={busy || chosen.length === 0 || reason.trim().length < 8}
                  onClick={() => send(true)}
                  className="rounded-full bg-[#111315] hover:bg-[#10b981] px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-40"
                >
                  {busy ? "Saving…" : `Apply ${chosen.length} change${chosen.length === 1 ? "" : "s"}`}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}

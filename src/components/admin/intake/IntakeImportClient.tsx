"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AlertTriangle, ArrowLeft, Check, ClipboardCopy, ClipboardPaste, Copy, Info, XCircle } from "lucide-react";
import { NOTIFICATION_FIELDS, TABLE_SECTIONS, buildNotificationPrompt, type TableKey } from "@/lib/intake/notification-format";

type Row = Record<string, unknown>;

interface PreviewResponse {
  parsed: {
    values: Row;
    errors: string[];
    warnings: string[];
    lists: Record<string, string[]>;
  };
  payload: { notification: Row; tables: Record<TableKey, Row[]>; mappingNotes: string[] };
  duplicates: Array<{ id: string; title: string; slug: string; publication_status: string; reason: string }>;
}

const LEVEL_LABEL: Record<string, string> = { central: "Central", state: "State", ut: "Union Territory" };

const TABLE_COLUMNS: Record<TableKey, Array<[string, string]>> = {
  vacancies: [["post_name", "Post"], ["category_name", "Category"], ["vacancy_count", "Count"], ["pay_level", "Pay level"]],
  fees: [["applicant_category", "Category"], ["fee_display_text", "Fee"], ["exemption_note", "Note"]],
  dates: [["event_label", "Event"], ["display_text", "Date"]],
  eligibility: [["post_name", "Post"], ["educational_qualification", "Qualification"]],
};

export function CopyButton({ text, label = "Copy prompt" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch {
          window.prompt("Copy this text:", text);
        }
      }}
      className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition"
    >
      {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
      {copied ? "Copied" : label}
    </button>
  );
}

export function PromptStep({ number, intro }: { number: number; intro: React.ReactNode }) {
  const prompt = buildNotificationPrompt();
  const [open, setOpen] = useState(false);
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
      <h2 className="text-base font-bold text-slate-900">
        <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">{number}</span>
        Ask Claude or Perplexity
      </h2>
      <div className="text-sm text-slate-600 space-y-1">{intro}</div>
      <div className="flex flex-wrap items-center gap-2">
        <CopyButton text={prompt} />
        <button type="button" onClick={() => setOpen((v) => !v)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
          {open ? "Hide" : "Show"} the prompt
        </button>
      </div>
      {open && <pre className="max-h-72 overflow-auto rounded-xl bg-slate-50 border border-slate-200 p-3 text-[11px] leading-relaxed text-slate-700 whitespace-pre-wrap">{prompt}</pre>}
    </section>
  );
}

export function MessageList({ errors, warnings, notes }: { errors: string[]; warnings: string[]; notes?: string[] }) {
  if (!errors.length && !warnings.length && !notes?.length) return null;
  return (
    <div className="space-y-2">
      {errors.length > 0 && (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-red-800">
            <XCircle className="h-4 w-4" aria-hidden="true" /> Fix before saving ({errors.length})
          </p>
          <ul className="mt-1 list-disc pl-6 text-sm text-red-800 space-y-0.5">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </div>
      )}
      {warnings.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-amber-900">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> Worth a look ({warnings.length})
          </p>
          <ul className="mt-1 list-disc pl-6 text-sm text-amber-900 space-y-0.5">
            {warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
      {notes && notes.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
            <Info className="h-4 w-4" aria-hidden="true" /> Matched to our lists
          </p>
          <ul className="mt-1 list-disc pl-6 text-sm text-slate-700 space-y-0.5">
            {notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function TablePreview({ tableKey, rows }: { tableKey: TableKey; rows: Row[] }) {
  if (!rows.length) return null;
  const cols = TABLE_COLUMNS[tableKey];
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left text-xs">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            {cols.map(([, label]) => (
              <th key={label} scope="col" className="px-3 py-2 font-semibold">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r, i) => (
            <tr key={i}>
              {cols.map(([key]) => (
                <td key={key} className="px-3 py-2 text-slate-800">
                  {r[key] === null || r[key] === undefined || r[key] === "" ? "—" : String(r[key])}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function IntakeImportClient({ cardId, cardTitle, cardPdf }: { cardId: string | null; cardTitle: string | null; cardPdf: string | null }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [preview, setPreview] = useState<PreviewResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [differentOne, setDifferentOne] = useState(false);

  async function send(create: boolean) {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/intake/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text, create, intake_id: cardId, allow_duplicate: differentOne }),
      });
      const json = await res.json().catch(() => ({}));
      if (create && res.ok) {
        router.push(`/admin/intake/verify/${json.item.id}?new=1`);
        return;
      }
      if (json.parsed) setPreview(json as PreviewResponse);
      if (!res.ok) setError(json.error ?? "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  const values = preview?.payload.notification ?? {};
  const canCreate = preview && preview.parsed.errors.length === 0 && (preview.duplicates.length === 0 || differentOne);

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <Link href="/admin/intake" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800">
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Content intake
        </Link>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 flex items-center gap-2">
          <ClipboardPaste className="h-6 w-6 text-emerald-600" aria-hidden="true" /> Import an AI reply
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          The AI does the typing; you do the checking. Nothing here is published. You get a draft, then check every key detail
          against the official PDF before it goes live.
        </p>
        {cardTitle && (
          <p className="mt-3 rounded-xl bg-emerald-50 border border-emerald-200/70 px-3 py-2 text-sm text-emerald-900">
            Drafting: <strong>{cardTitle}</strong>
            {cardPdf && (
              <>
                {" · "}
                <a href={cardPdf} target="_blank" rel="noopener noreferrer" className="font-semibold underline">
                  Official PDF
                </a>
              </>
            )}
          </p>
        )}
      </div>

      <PromptStep
        number={1}
        intro={
          <>
            <p>Copy the prompt, open Claude or Perplexity, paste it, and attach the official notification PDF (or paste its official link).</p>
            <p className="text-xs text-slate-500">Use the PDF from the official website only. Never a coaching site, a news story or a WhatsApp forward.</p>
          </>
        }
      />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-base font-bold text-slate-900">
          <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">2</span>
          Paste the whole reply
        </h2>
        <label htmlFor="ai-reply" className="sr-only">
          AI reply
        </label>
        <textarea
          id="ai-reply"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setPreview(null);
            setDifferentOne(false);
          }}
          rows={12}
          placeholder={"=== NOTIFICATION ===\nTitle: …\n…\n=== END ==="}
          className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100"
        />
        <button
          type="button"
          disabled={busy || text.trim().length < 20}
          onClick={() => send(false)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-40"
        >
          <ClipboardCopy className="h-4 w-4" aria-hidden="true" /> {busy && !preview ? "Reading…" : "Read the reply"}
        </button>
      </section>

      {preview && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 space-y-5" aria-labelledby="preview-heading">
          <h2 id="preview-heading" className="text-base font-bold text-slate-900">
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">3</span>
            What will be saved
          </h2>

          <MessageList errors={preview.parsed.errors} warnings={preview.parsed.warnings} notes={preview.payload.mappingNotes} />

          {preview.duplicates.length > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 space-y-2">
              <p className="text-sm font-bold text-amber-900">We may already have this</p>
              <ul className="space-y-1 text-sm">
                {preview.duplicates.map((d) => (
                  <li key={d.id} className="text-amber-900">
                    <Link href={`/admin/notifications/${d.id}/edit`} className="font-semibold underline">
                      {d.title}
                    </Link>{" "}
                    <span className="text-xs">({d.reason}, {d.publication_status})</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-amber-900">If it’s a corrigendum or new date for one of these, use “Update from source” on that one instead.</p>
              <label className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <input type="checkbox" checked={differentOne} onChange={(e) => setDifferentOne(e.target.checked)} className="h-4 w-4 accent-emerald-600" />
                This is a different notification
              </label>
            </div>
          )}

          <dl className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-x-4 gap-y-2 text-sm">
            {NOTIFICATION_FIELDS.filter((f) => !["place", "job_category"].includes(f.key)).map((f) => {
              const v = values[f.key];
              const empty = v === null || v === undefined || v === "";
              return (
                <div key={f.key} className="contents">
                  <dt className="font-semibold text-slate-500">
                    {f.label}
                    {f.critical && <span className="ml-1 text-[10px] font-bold uppercase text-emerald-700">check</span>}
                  </dt>
                  <dd className={`break-words ${empty ? "text-slate-400" : "text-slate-900"}`}>
                    {empty ? "—" : f.kind === "level" ? LEVEL_LABEL[String(v)] ?? String(v) : String(v)}
                  </dd>
                </div>
              );
            })}
          </dl>

          {(Object.keys(TABLE_SECTIONS) as TableKey[]).map((k) =>
            preview.payload.tables[k]?.length ? (
              <div key={k} className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">{TABLE_SECTIONS[k].title}</h3>
                <TablePreview tableKey={k} rows={preview.payload.tables[k]} />
              </div>
            ) : null
          )}

          {error && (
            <p role="alert" className="text-sm font-medium text-red-700">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">
            <button
              type="button"
              disabled={busy || !canCreate}
              onClick={() => send(true)}
              className="rounded-full bg-[#111315] hover:bg-[#10b981] px-5 py-2.5 text-sm font-semibold text-white transition disabled:opacity-40"
            >
              {busy ? "Saving…" : "Save as draft and check it"}
            </button>
            <p className="text-xs text-slate-500">Saved as a draft. Next you’ll check it against the PDF.</p>
          </div>
        </section>
      )}
      {!preview && error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

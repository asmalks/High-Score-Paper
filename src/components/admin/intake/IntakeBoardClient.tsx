"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, ClipboardPaste, ExternalLink, Globe, Inbox, Plus, RefreshCw, ShieldCheck, Trash2, UserRound } from "lucide-react";

type Row = Record<string, unknown>;
interface LinkedNotification {
  slug: string;
  publication_status: string;
  last_verified_at: string | null;
  application_closing_date: string | null;
}
interface Option {
  id: string;
  name: string;
}

const COLUMNS = [
  { stage: "inbox", title: "Inbox", hint: "Spotted on an official site. Not drafted yet." },
  { stage: "drafted", title: "Drafted", hint: "Draft saved. Check it against the PDF, then publish." },
  { stage: "needs_update", title: "Needs update", hint: "A corrigendum or new date is out." },
  { stage: "published", title: "Published", hint: "Live on the site." },
] as const;

const STAGE_LABEL: Record<string, string> = {
  inbox: "Inbox",
  drafted: "Drafted",
  needs_update: "Needs update",
  published: "Published",
  dropped: "Dropped",
};

function daysUntil(date: unknown): number | null {
  if (!date) return null;
  const end = new Date(`${String(date).slice(0, 10)}T23:59:59+05:30`).getTime();
  return Math.ceil((end - Date.now()) / 86_400_000);
}

function ago(iso: unknown): string {
  if (!iso) return "Not checked yet";
  const mins = Math.round((Date.now() - new Date(String(iso)).getTime()) / 60_000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

function checkedToday(iso: unknown): boolean {
  if (!iso) return false;
  const fmt = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return fmt(new Date(String(iso))) === fmt(new Date());
}

export function IntakeBoardClient({
  initialCards,
  initialSources,
  states,
  uts,
  categories,
  notifications,
  adminName,
}: {
  initialCards: Row[];
  initialSources: Row[];
  states: Option[];
  uts: Option[];
  categories: Option[];
  notifications: Record<string, LinkedNotification>;
  adminName: string;
}) {
  const [cards, setCards] = useState(initialCards);
  const [sources, setSources] = useState(initialSources);
  const [level, setLevel] = useState("");
  const [place, setPlace] = useState("");
  const [category, setCategory] = useState("");
  const [mine, setMine] = useState(false);
  const [showDropped, setShowDropped] = useState(false);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const placeName = useMemo(() => {
    const m = new Map<string, string>();
    for (const s of [...states, ...uts]) m.set(s.id, s.name);
    return m;
  }, [states, uts]);
  const categoryName = useMemo(() => new Map(categories.map((c) => [c.id, c.name])), [categories]);

  const visible = cards.filter((c) => {
    if (level && c.jurisdiction_level !== level) return false;
    if (place && c.state_id !== place && c.ut_id !== place) return false;
    if (category && c.job_category_id !== category) return false;
    if (mine && c.assigned_to_name !== adminName) return false;
    return true;
  });

  async function patchCard(id: string, patch: Row) {
    setBusy(id);
    setError(null);
    try {
      const res = await fetch("/api/admin/intake", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...patch }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setError(json.error ?? "Couldn't save.");
      setCards((prev) => prev.map((c) => (c.id === id ? json.item : c)));
    } finally {
      setBusy(null);
    }
  }

  async function removeCard(id: string) {
    if (!window.confirm("Remove this card from the board? The notification itself (if any) is not deleted.")) return;
    setBusy(id);
    try {
      const res = await fetch(`/api/admin/intake?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (res.ok) setCards((prev) => prev.filter((c) => c.id !== id));
      else setError("Couldn't remove the card.");
    } finally {
      setBusy(null);
    }
  }

  async function markChecked(id: string) {
    setBusy(id);
    try {
      const res = await fetch("/api/admin/intake/sources", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setError(json.error ?? "Couldn't save.");
      setSources((prev) => prev.map((s) => (s.id === id ? json.item : s)));
    } finally {
      setBusy(null);
    }
  }

  const checkedCount = sources.filter((s) => checkedToday(s.last_checked_at)).length;
  const dropped = visible.filter((c) => c.stage === "dropped");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Inbox className="h-6 w-6 text-emerald-600" aria-hidden="true" /> Content intake
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Every recruitment from first sighting to published. Check the official sites, add what’s new to the inbox, draft it
            with an AI reply, check it against the PDF, then publish.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-emerald-300"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> Add to inbox
          </button>
          <Link
            href="/admin/intake/import"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition"
          >
            <ClipboardPaste className="h-4 w-4" aria-hidden="true" /> Import AI reply
          </Link>
        </div>
      </div>

      {adding && (
        <AddCardForm
          states={states}
          uts={uts}
          categories={categories}
          onCancel={() => setAdding(false)}
          onAdded={(card) => {
            setCards((prev) => [card, ...prev]);
            setAdding(false);
          }}
        />
      )}

      {error && (
        <p role="alert" className="text-sm font-medium text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect label="Level" value={level} onChange={setLevel} options={[
          { id: "central", name: "Central" },
          { id: "state", name: "State" },
          { id: "ut", name: "Union Territory" },
        ]} />
        <FilterSelect label="State or UT" value={place} onChange={setPlace} options={[...states, ...uts]} />
        <FilterSelect label="Category" value={category} onChange={setCategory} options={categories} />
        <button
          type="button"
          aria-pressed={mine}
          onClick={() => setMine((v) => !v)}
          className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            mine ? "bg-[#111315] border-[#111315] text-white" : "bg-white border-slate-200 text-slate-700 hover:border-emerald-300"
          }`}
        >
          <UserRound className="h-3.5 w-3.5" aria-hidden="true" /> Mine
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-4">
        {COLUMNS.map((col) => {
          const items = visible
            .filter((c) => c.stage === col.stage)
            .sort((a, b) => {
              if (col.stage === "published") return String(b.updated_at).localeCompare(String(a.updated_at));
              // Soonest last date first: those can't wait.
              return String(a.closing_date ?? "9999").localeCompare(String(b.closing_date ?? "9999"));
            });
          return (
            <section key={col.stage} aria-labelledby={`col-${col.stage}`} className="rounded-2xl bg-slate-50 border border-slate-200/70 p-3 space-y-3 min-w-0">
              <header className="px-1">
                <h2 id={`col-${col.stage}`} className="flex items-center justify-between text-sm font-bold text-slate-900">
                  {col.title}
                  <span className="tabular-nums rounded-full bg-white border border-slate-200 px-2 text-[11px] font-bold text-slate-500">{items.length}</span>
                </h2>
                <p className="text-[11px] text-slate-500 mt-0.5">{col.hint}</p>
              </header>
              {items.length === 0 ? (
                <p className="rounded-xl border border-dashed border-slate-200 bg-white/60 p-4 text-center text-xs text-slate-400">Nothing here.</p>
              ) : (
                <ul className="space-y-2">
                  {items.map((c) => (
                    <IntakeCard
                      key={String(c.id)}
                      card={c}
                      busy={busy === c.id}
                      placeName={placeName}
                      categoryName={categoryName}
                      linked={c.notification_id ? notifications[String(c.notification_id)] : undefined}
                      adminName={adminName}
                      onPatch={patchCard}
                      onRemove={removeCard}
                    />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {dropped.length > 0 && (
        <div>
          <button type="button" onClick={() => setShowDropped((v) => !v)} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
            {showDropped ? "Hide" : "Show"} dropped ({dropped.length})
          </button>
          {showDropped && (
            <ul className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
              {dropped.map((c) => (
                <IntakeCard
                  key={String(c.id)}
                  card={c}
                  busy={busy === c.id}
                  placeName={placeName}
                  categoryName={categoryName}
                  adminName={adminName}
                  onPatch={patchCard}
                  onRemove={removeCard}
                />
              ))}
            </ul>
          )}
        </div>
      )}

      <section aria-labelledby="sources-heading" className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="sources-heading" className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Globe className="h-5 w-5 text-emerald-600" aria-hidden="true" /> Today’s source check
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Open each official portal, add anything new to the inbox, then mark it checked. Least recently checked first.
            </p>
          </div>
          <p className="text-sm font-semibold text-slate-700 tabular-nums">
            {checkedCount} of {sources.length} checked today
          </p>
        </div>
        {sources.length === 0 ? (
          <p className="text-sm text-slate-500">
            No official sources yet. Add them under <Link href="/admin/official-sources" className="text-[#059669] hover:underline">Official Sources</Link>.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {sources.map((s) => {
              const done = checkedToday(s.last_checked_at);
              return (
                <li key={String(s.id)} className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
                  {done ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" aria-label="Checked today" />
                  ) : (
                    <span className="h-5 w-5 shrink-0 rounded-full border-2 border-slate-300" aria-label="Not checked today" />
                  )}
                  <div className="min-w-[12rem] flex-1">
                    <p className="text-sm font-semibold text-slate-900">{String(s.source_name)}</p>
                    <p className="text-xs text-slate-500">
                      {ago(s.last_checked_at)}
                      {s.last_checked_by_name ? ` · ${String(s.last_checked_by_name)}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-2 pl-8 sm:pl-0">
                  <a
                    href={String(s.recruitment_page_url || s.official_website)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300"
                  >
                    Open portal <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <button
                    type="button"
                    disabled={busy === s.id}
                    onClick={() => markChecked(String(s.id))}
                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition disabled:opacity-50 ${
                      done ? "border border-slate-200 text-slate-600 hover:border-emerald-300" : "bg-[#111315] hover:bg-[#10b981] text-white"
                    }`}
                  >
                    {done ? "Checked again" : "Mark checked"}
                  </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: Option[] }) {
  return (
    <label className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white pl-3 pr-1 py-1 text-xs font-semibold text-slate-600">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="rounded-full bg-transparent py-0.5 text-xs font-semibold text-slate-900 focus:outline-none">
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.name}
          </option>
        ))}
      </select>
    </label>
  );
}

function IntakeCard({
  card: c,
  busy,
  placeName,
  categoryName,
  linked,
  adminName,
  onPatch,
  onRemove,
}: {
  card: Row;
  busy: boolean;
  placeName: Map<string, string>;
  categoryName: Map<string, string>;
  linked?: LinkedNotification;
  adminName: string;
  onPatch: (id: string, patch: Row) => void;
  onRemove: (id: string) => void;
}) {
  const id = String(c.id);
  const nid = c.notification_id ? String(c.notification_id) : null;
  // Once drafted, the notification's own last date is the one that counts (corrigenda change it).
  const left = daysUntil(linked ? linked.application_closing_date : c.closing_date);
  const where =
    c.jurisdiction_level === "central"
      ? "Central"
      : placeName.get(String(c.state_id ?? c.ut_id ?? "")) ?? (c.jurisdiction_level === "ut" ? "UT" : c.jurisdiction_level === "state" ? "State" : null);
  const cat = c.job_category_id ? categoryName.get(String(c.job_category_id)) : null;

  return (
    <li className={`rounded-xl border border-slate-200 bg-white p-3 space-y-2 ${busy ? "opacity-60" : ""}`}>
      <p className="text-sm font-semibold text-slate-900 leading-snug">{String(c.title)}</p>
      <div className="flex flex-wrap gap-1.5 text-[11px] font-semibold">
        {where && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{where}</span>}
        {cat && <span className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600">{cat}</span>}
        {left !== null && c.stage !== "published" && (
          <span
            className={`rounded-full px-2 py-0.5 ${
              left < 0 ? "bg-slate-100 text-slate-500" : left <= 3 ? "bg-red-50 text-red-700" : left <= 10 ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"
            }`}
          >
            {left < 0 ? "Closed" : left === 0 ? "Closes today" : `${left} days left`}
          </span>
        )}
        {linked?.last_verified_at && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-800">
            <ShieldCheck className="h-3 w-3" aria-hidden="true" /> Checked
          </span>
        )}
      </div>
      {c.notes ? <p className="text-xs text-slate-500 whitespace-pre-line">{String(c.notes)}</p> : null}
      <p className="text-[11px] text-slate-400">
        {c.assigned_to_name ? `With ${String(c.assigned_to_name)}` : "Not assigned"}
        {c.assigned_to_name !== adminName && (
          <>
            {" · "}
            <button type="button" onClick={() => onPatch(id, { assigned_to_name: adminName })} className="font-semibold text-[#059669] hover:underline">
              Take it
            </button>
          </>
        )}
      </p>

      <div className="flex flex-wrap gap-1.5 pt-1">
        {c.stage === "inbox" && (
          <Link
            href={`/admin/intake/import?card=${encodeURIComponent(id)}`}
            className="inline-flex items-center gap-1 rounded-full bg-[#111315] hover:bg-[#10b981] px-3 py-1.5 text-xs font-semibold text-white transition"
          >
            <ClipboardPaste className="h-3.5 w-3.5" aria-hidden="true" /> Draft it
          </Link>
        )}
        {c.stage === "drafted" && nid && (
          <Link
            href={`/admin/intake/verify/${nid}`}
            className="inline-flex items-center gap-1 rounded-full bg-[#111315] hover:bg-[#10b981] px-3 py-1.5 text-xs font-semibold text-white transition"
          >
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> Verify & publish
          </Link>
        )}
        {(c.stage === "needs_update" || c.stage === "published") && nid && (
          <Link
            href={`/admin/intake/update/${nid}`}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              c.stage === "needs_update" ? "bg-[#111315] hover:bg-[#10b981] text-white" : "border border-slate-200 text-slate-700 hover:border-emerald-300"
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Update from source
          </Link>
        )}
        {nid && (
          <Link href={`/admin/notifications/${nid}/edit`} className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300">
            Edit
          </Link>
        )}
        {linked?.publication_status === "published" && (
          <a
            href={`/notifications/${linked.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300"
          >
            View <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
        {!nid && typeof c.source_url === "string" && c.source_url && (
          <a
            href={c.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300"
          >
            Source <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2">
        <label className="flex items-center gap-1 text-[11px] font-semibold text-slate-500">
          Move to
          <select
            value={String(c.stage)}
            onChange={(e) => onPatch(id, { stage: e.target.value })}
            className="rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[11px] font-semibold text-slate-800"
          >
            {Object.entries(STAGE_LABEL).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        {(c.stage === "inbox" || c.stage === "dropped") && (
          <button type="button" onClick={() => onRemove(id)} className="text-slate-400 hover:text-red-600" aria-label={`Remove ${String(c.title)}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}

function AddCardForm({
  states,
  uts,
  categories,
  onCancel,
  onAdded,
}: {
  states: Option[];
  uts: Option[];
  categories: Option[];
  onCancel: () => void;
  onAdded: (card: Row) => void;
}) {
  const [form, setForm] = useState({ title: "", source_url: "", official_pdf_url: "", jurisdiction_level: "central", place: "", job_category_id: "", closing_date: "", notes: "" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const { place, ...rest } = form;
      const res = await fetch("/api/admin/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...rest,
          state_id: form.jurisdiction_level === "state" ? place || null : null,
          ut_id: form.jurisdiction_level === "ut" ? place || null : null,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) return setError(json.error ?? "Couldn't add.");
      onAdded(json.item);
    } finally {
      setSaving(false);
    }
  }

  const input = "w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-100";
  const placeOptions = form.jurisdiction_level === "state" ? states : form.jurisdiction_level === "ut" ? uts : [];

  return (
    <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-5 grid gap-3 sm:grid-cols-2">
      <label className="sm:col-span-2 text-xs font-semibold text-slate-600 space-y-1">
        <span>What did you spot?</span>
        <input required value={form.title} onChange={set("title")} placeholder="e.g. Kerala PSC LDC 2026 (Cat. No. 123/2026)" className={input} />
      </label>
      <label className="text-xs font-semibold text-slate-600 space-y-1">
        <span>Official page link</span>
        <input type="url" value={form.source_url} onChange={set("source_url")} placeholder="https://" className={input} />
      </label>
      <label className="text-xs font-semibold text-slate-600 space-y-1">
        <span>Official PDF link (if you have it)</span>
        <input type="url" value={form.official_pdf_url} onChange={set("official_pdf_url")} placeholder="https://" className={input} />
      </label>
      <label className="text-xs font-semibold text-slate-600 space-y-1">
        <span>Level</span>
        <select value={form.jurisdiction_level} onChange={set("jurisdiction_level")} className={input}>
          <option value="central">Central</option>
          <option value="state">State</option>
          <option value="ut">Union Territory</option>
        </select>
      </label>
      {placeOptions.length > 0 ? (
        <label className="text-xs font-semibold text-slate-600 space-y-1">
          <span>{form.jurisdiction_level === "ut" ? "Union Territory" : "State"}</span>
          <select value={form.place} onChange={set("place")} className={input}>
            <option value="">Choose</option>
            {placeOptions.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <div className="hidden sm:block" />
      )}
      <label className="text-xs font-semibold text-slate-600 space-y-1">
        <span>Category</span>
        <select value={form.job_category_id} onChange={set("job_category_id")} className={input}>
          <option value="">Choose</option>
          {categories.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name}
            </option>
          ))}
        </select>
      </label>
      <label className="text-xs font-semibold text-slate-600 space-y-1">
        <span>Last date to apply (if known)</span>
        <input type="date" value={form.closing_date} onChange={set("closing_date")} className={input} />
      </label>
      <label className="sm:col-span-2 text-xs font-semibold text-slate-600 space-y-1">
        <span>Notes for the team</span>
        <textarea rows={2} value={form.notes} onChange={set("notes")} className={input} />
      </label>
      {error && (
        <p role="alert" className="sm:col-span-2 text-sm font-medium text-red-700">
          {error}
        </p>
      )}
      <div className="sm:col-span-2 flex gap-2 justify-end">
        <button type="button" onClick={onCancel} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
          Cancel
        </button>
        <button type="submit" disabled={saving} className="rounded-full bg-[#111315] hover:bg-[#10b981] px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50">
          {saving ? "Adding…" : "Add to inbox"}
        </button>
      </div>
    </form>
  );
}

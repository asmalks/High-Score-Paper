import Link from "next/link";
import type { GkNoteSummary } from "@/lib/data/gk";
import { groupBySubject } from "@/lib/data/gk";
import { GK_SUBJECTS, gkSubjectLabel } from "@/lib/gk/content";
import { formatUpdatedLabel } from "@/lib/notifications/status";

export function GkNoteCard({ note, showPlace = false }: { note: GkNoteSummary; showPlace?: boolean }) {
  return (
    <Link
      href={`/gk/notes/${note.slug}`}
      className="group block h-full rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-300 transition"
    >
      <span className="block text-sm font-bold text-slate-900 leading-snug group-hover:text-[#059669]">{note.title}</span>
      {note.summary && <span className="mt-1 block text-xs text-slate-500 leading-relaxed line-clamp-2">{note.summary}</span>}
      <span className="mt-2 block text-[11px] text-slate-400">
        {[showPlace ? (note.placeName ?? "India") : null, showPlace ? gkSubjectLabel(note.subject) : null, note.updatedAt ? formatUpdatedLabel(note.updatedAt) : null]
          .filter(Boolean)
          .join(" · ")}
      </span>
    </Link>
  );
}

/** Notes grouped under subject headings, with a jump bar when there are several subjects. */
export function GkNoteList({ notes, idPrefix = "s" }: { notes: GkNoteSummary[]; idPrefix?: string }) {
  const groups = groupBySubject(notes, GK_SUBJECTS);
  return (
    <div className="space-y-8">
      {groups.length > 1 && (
        <nav aria-label="Subjects" className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none]">
          <ul className="flex gap-2 w-max">
            {groups.map((g) => (
              <li key={g.subject}>
                <a
                  href={`#${idPrefix}-${g.subject}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
                >
                  {gkSubjectLabel(g.subject)}
                  <span className="rounded-full bg-slate-100 px-1.5 text-[10px] font-bold text-slate-500 tabular-nums">{g.notes.length}</span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      {groups.map((g) => (
        <section key={g.subject} id={`${idPrefix}-${g.subject}`} aria-labelledby={`${idPrefix}-h-${g.subject}`} className="space-y-3 scroll-mt-24">
          <h3 id={`${idPrefix}-h-${g.subject}`} className="text-base font-bold text-slate-900">
            {gkSubjectLabel(g.subject)}
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {g.notes.map((n) => (
              <li key={n.id}>
                <GkNoteCard note={n} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

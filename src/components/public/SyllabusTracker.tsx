"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Printer, RotateCcw } from "lucide-react";
import type { TrackerSyllabus } from "@/lib/data/syllabus-tracker";
import {
  TRACKER_INDEX_KEY,
  countDone,
  parseIndex,
  parseProgress,
  percent,
  serializeProgress,
  trackerKey,
  upsertIndex,
} from "@/lib/syllabus/progress";

type Syllabus = TrackerSyllabus;

interface Item {
  id: string;
  title: string;
  href: string | null;
}

/** A subject's tickable items: its topics, or the subject itself when it has none yet. */
function subjectItems(examSlug: string, subject: Syllabus["subjects"][number]): Array<{ unit: string | null; items: Item[] }> {
  const groups = subject.units.map((u) => ({
    unit: u.title,
    items: u.topics.map((t) => ({
      id: t.id,
      title: t.title,
      href: `/exams/${examSlug}/syllabus/${subject.slug}/${t.slug}`,
    })),
  }));
  if (groups.length > 0) return groups;
  return [{ unit: null, items: [{ id: `s:${subject.id}`, title: `${subject.title} (whole paper)`, href: `/exams/${examSlug}/syllabus/${subject.slug}` }] }];
}

function ProgressBar({ value, label, size = "md" }: { value: number; label: string; size?: "sm" | "md" }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      className={`w-full overflow-hidden rounded-full bg-slate-100 ${size === "sm" ? "h-1.5" : "h-2.5"}`}
    >
      <div className="h-full rounded-full bg-[#10b981] transition-[width] duration-300 print:bg-slate-700" style={{ width: `${value}%` }} />
    </div>
  );
}

export function SyllabusTracker({
  examSlug,
  examTitle,
  syllabuses,
}: {
  examSlug: string;
  examTitle: string;
  syllabuses: Syllabus[];
}) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [loaded, setLoaded] = useState(false);
  const storageKey = trackerKey(examSlug);

  const structure = useMemo(
    () =>
      syllabuses.map((s) => ({
        ...s,
        subjects: s.subjects.map((sub) => {
          const groups = subjectItems(examSlug, sub);
          return { ...sub, groups, ids: groups.flatMap((g) => g.items.map((i) => i.id)) };
        }),
      })),
    [syllabuses, examSlug]
  );
  const allIds = useMemo(() => structure.flatMap((s) => s.subjects.flatMap((sub) => sub.ids)), [structure]);

  useEffect(() => {
    const read = () => {
      try {
        setDone(parseProgress(window.localStorage.getItem(storageKey)));
      } catch {
        // Storage blocked (private mode): the tracker still works for this visit.
      }
      setLoaded(true);
    };
    read();
    const onStorage = (e: StorageEvent) => {
      if (e.key === storageKey) read();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [storageKey]);

  const persist = useCallback(
    (next: Set<string>) => {
      try {
        window.localStorage.setItem(storageKey, serializeProgress(next));
        const index = upsertIndex(parseIndex(window.localStorage.getItem(TRACKER_INDEX_KEY)), {
          slug: examSlug,
          title: examTitle,
          done: countDone(next, allIds),
          total: allIds.length,
          updatedAt: new Date().toISOString(),
        });
        window.localStorage.setItem(TRACKER_INDEX_KEY, JSON.stringify(index));
      } catch {
        // Ignore storage errors; progress stays in memory.
      }
    },
    [storageKey, examSlug, examTitle, allIds]
  );

  const toggle = (id: string) => {
    const next = new Set(done);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setDone(next);
    persist(next);
  };

  const reset = () => {
    if (!window.confirm(`Clear all ticks for ${examTitle}? This can't be undone.`)) return;
    const next = new Set<string>();
    setDone(next);
    persist(next);
  };

  const totalDone = countDone(done, allIds);
  const overall = percent(totalDone, allIds.length);

  if (allIds.length === 0) return null;

  return (
    <div className="space-y-6">
      <section
        aria-labelledby="tracker-heading"
        className="bento-card p-5 sm:p-6 space-y-4 print:shadow-none"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="tracker-heading" className="text-lg font-extrabold text-slate-900 tracking-tight">
              Your progress
            </h2>
            <p className="text-xs text-slate-500" aria-live="polite">
              {loaded ? `${totalDone} of ${allIds.length} topics done` : `${allIds.length} topics`} · saved on this device, no login needed
            </p>
          </div>
          <p className="text-3xl font-extrabold text-slate-900 tabular-nums">{overall}%</p>
        </div>
        <ProgressBar value={overall} label={`${examTitle} syllabus completed`} />
        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
          >
            <Printer className="h-3.5 w-3.5" /> Print or save as PDF
          </button>
          {totalDone > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white hover:border-rose-300 hover:text-rose-700 text-slate-700 px-4 py-2 text-xs font-semibold transition"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Start over
            </button>
          )}
          {structure.length > 1 &&
            structure.map((s) => (
              <a
                key={s.id}
                href={`#stage-${s.id}`}
                className="inline-flex items-center rounded-full border border-slate-200 bg-white hover:border-emerald-300 hover:text-[#059669] text-slate-700 px-3.5 py-2 text-xs font-semibold transition"
              >
                {s.stageName ?? s.title}
              </a>
            ))}
        </div>
      </section>

      {structure.map((syllabus) => {
        const stageIds = syllabus.subjects.flatMap((s) => s.ids);
        const stageDone = countDone(done, stageIds);
        return (
          <section key={syllabus.id} id={`stage-${syllabus.id}`} aria-labelledby={`stage-h-${syllabus.id}`} className="space-y-3 scroll-mt-24">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id={`stage-h-${syllabus.id}`} className="text-xl font-extrabold text-slate-900 tracking-tight">
                {syllabus.stageName ?? syllabus.title}
              </h2>
              <span className="text-xs font-semibold text-slate-500 tabular-nums">
                {stageDone}/{stageIds.length} · {percent(stageDone, stageIds.length)}%
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
              {syllabus.subjects.map((subject) => {
                const subjectDone = countDone(done, subject.ids);
                const complete = subjectDone === subject.ids.length && subject.ids.length > 0;
                return (
                  <details key={subject.id} open className="bento-card group overflow-hidden print:break-inside-avoid">
                    <summary className="list-none cursor-pointer p-4 sm:p-5 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-bold text-slate-900 leading-snug flex items-center gap-2">
                          {complete && (
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#10b981] text-white" aria-label="Completed">
                              <Check className="h-3 w-3" />
                            </span>
                          )}
                          {subject.title}
                        </h3>
                        <span className="flex items-center gap-2 shrink-0 text-xs font-semibold text-slate-500 tabular-nums">
                          {subjectDone}/{subject.ids.length}
                          <ChevronDown className="h-4 w-4 transition group-open:rotate-180 print:hidden" aria-hidden="true" />
                        </span>
                      </div>
                      <ProgressBar value={percent(subjectDone, subject.ids.length)} label={`${subject.title} completed`} size="sm" />
                    </summary>

                    <div className="border-t border-slate-100 px-2 sm:px-3 py-2 space-y-2">
                      {subject.groups.map((group, gi) => (
                        <div key={gi}>
                          {group.unit && (
                            <p className="px-2 pt-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-slate-400">{group.unit}</p>
                          )}
                          <ul>
                            {group.items.map((item) => {
                              const checked = done.has(item.id);
                              return (
                                <li key={item.id} className="flex items-center gap-1">
                                  <label className="flex flex-1 min-h-11 cursor-pointer items-center gap-3 rounded-xl px-2 py-2 hover:bg-slate-50">
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={() => toggle(item.id)}
                                      className="h-5 w-5 shrink-0 rounded-md border-slate-300 accent-[#10b981]"
                                    />
                                    <span className={`text-sm leading-snug ${checked ? "text-slate-400 line-through" : "text-slate-800"}`}>
                                      {item.title}
                                    </span>
                                  </label>
                                  {item.href && (
                                    <Link
                                      href={item.href}
                                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-50 hover:text-[#059669] print:hidden"
                                      aria-label={`Read about ${item.title}`}
                                    >
                                      <ArrowUpRight className="h-4 w-4" />
                                    </Link>
                                  )}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </details>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

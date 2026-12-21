"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

type Option = { slug: string; name: string };

/** Region and category pickers for the exam calendar. Changing one reloads the page with the new filter. */
export function CalendarFilters({
  basePath,
  params,
  states,
  uts,
  categories,
}: {
  basePath: string;
  params: Record<string, string | undefined>;
  states: Option[];
  uts: Option[];
  categories: Option[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const region = params.state ? `place:${params.state}` : params.scope ?? "";

  const go = (next: Record<string, string | undefined>) => {
    const merged = { ...params, ...next };
    const qs = new URLSearchParams();
    for (const [key, value] of Object.entries(merged)) {
      if (value) qs.set(key, value);
    }
    const query = qs.toString();
    startTransition(() => router.push(`${basePath}${query ? `?${query}` : ""}`, { scroll: false }));
  };

  const onRegion = (value: string) => {
    if (value.startsWith("place:")) go({ state: value.slice(6), scope: undefined });
    else go({ scope: value || undefined, state: undefined });
  };

  const selectClass =
    "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400";

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" aria-busy={pending}>
      <label className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-600">Central or state</span>
        <select className={selectClass} value={region} onChange={(e) => onRegion(e.target.value)}>
          <option value="">All India (central and states)</option>
          <option value="central">Central government only</option>
          <option value="state">All states</option>
          <optgroup label="Pick a state">
            {states.map((s) => (
              <option key={s.slug} value={`place:${s.slug}`}>
                {s.name}
              </option>
            ))}
          </optgroup>
          <optgroup label="Union territories">
            {uts.map((u) => (
              <option key={u.slug} value={`place:${u.slug}`}>
                {u.name}
              </option>
            ))}
          </optgroup>
        </select>
      </label>
      <label className="space-y-1.5">
        <span className="block text-xs font-semibold text-slate-600">Job category</span>
        <select
          className={selectClass}
          value={params.category ?? ""}
          onChange={(e) => go({ category: e.target.value || undefined })}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

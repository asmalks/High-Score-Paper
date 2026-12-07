"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, ArrowRight } from "lucide-react";

interface SuggestionItem {
  result_group: string;
  title: string;
  url_path: string;
}

export function SearchBar({
  initialQuery = "",
  placeholder = "Search govt jobs, exams, boards, syllabus topics, or PYQs...",
  large = false,
}: {
  initialQuery?: string;
  placeholder?: string;
  large?: boolean;
}) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>([]);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search/suggest?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const json = await res.json();
          setSuggestions(json.suggestions ?? []);
          setOpen(true);
        }
      } catch {
        // Ignore transient suggestion errors
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    setOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit} role="search" className="relative flex items-center">
        <Search className={`absolute left-4 text-slate-400 pointer-events-none ${large ? "h-4.5 w-4.5" : "h-3.5 w-3.5"}`} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          placeholder={placeholder}
          aria-label="Global search"
          className={`w-full rounded-full border border-slate-200/90 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#2563eb] focus:outline-none focus:ring-4 focus:ring-[#2563eb]/10 transition ${
            large
              ? "pl-11 pr-28 py-3.5 text-sm shadow-[0_6px_24px_-6px_rgba(15,23,42,0.08)]"
              : "pl-9 pr-16 py-2 text-xs"
          }`}
        />
        <button
          type="submit"
          className={`absolute right-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#0f172a] hover:bg-[#2563eb] text-white font-semibold transition cursor-pointer ${
            large ? "px-5 py-2 text-xs" : "px-3.5 py-1 text-[11px]"
          }`}
        >
          {large ? (
            <>
              Search <ArrowRight className="h-3.5 w-3.5" />
            </>
          ) : (
            "Search"
          )}
        </button>
      </form>

      {open && suggestions.length > 0 && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl border border-slate-200 bg-white shadow-xl z-50 overflow-hidden">
          <div className="divide-y divide-slate-100">
            {suggestions.map((s, idx) => (
              <Link
                key={`${s.url_path}-${idx}`}
                href={s.url_path}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50"
              >
                <span className="font-medium text-slate-800 truncate">{s.title}</span>
                <span className="ml-3 shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                  {s.result_group}
                </span>
              </Link>
            ))}
          </div>
          <Link
            href={`/search?q=${encodeURIComponent(query.trim())}`}
            onClick={() => setOpen(false)}
            className="block bg-slate-50 px-4 py-2.5 text-xs font-semibold text-[#1e3a8a] hover:underline"
          >
            View all results for &ldquo;{query.trim()}&rdquo; →
          </Link>
        </div>
      )}
    </div>
  );
}

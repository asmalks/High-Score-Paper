"use client";

import { Printer } from "lucide-react";

export function PrintButton({ label = "Print or save as PDF", className }: { label?: string; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={
        className ??
        "inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition print:hidden"
      }
    >
      <Printer className="h-4 w-4" aria-hidden="true" /> {label}
    </button>
  );
}

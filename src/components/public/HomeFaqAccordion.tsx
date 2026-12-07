"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export function HomeFaqAccordion({ items }: { items: FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white divide-y divide-slate-100">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="px-6 py-4">
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              className="w-full flex items-center justify-between gap-4 text-left text-sm font-medium text-slate-900 hover:text-[#1e3a8a] transition cursor-pointer"
            >
              <span>{item.question}</span>
              <span className="text-slate-400 shrink-0">
                {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              </span>
            </button>
            {isOpen && (
              <p className="mt-2.5 text-xs sm:text-sm text-slate-500 leading-relaxed pr-6">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}

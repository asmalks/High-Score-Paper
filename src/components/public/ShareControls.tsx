"use client";

import { useState } from "react";
import { Share2, Check, Copy } from "lucide-react";

interface ShareControlsProps {
  title: string;
  url: string;
  organisation?: string | null;
  closingDate?: string | null;
}

export function ShareControls({ title, url, organisation, closingDate }: ShareControlsProps) {
  const [copied, setCopied] = useState(false);

  const shareText = organisation
    ? `${title} — ${organisation}${closingDate ? ` | Last Date: ${closingDate}` : ""} | ${url}`
    : `${title} — ${url}`;

  const encodedText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  async function copyLink() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-4 flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-600">
        <Share2 className="h-4 w-4 text-[#059669]" />
        Share Notice
      </div>
      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
        <a
          href={`https://wa.me/?text=${encodedText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#25D366] text-white px-3.5 py-1.5 hover:opacity-90 transition"
        >
          WhatsApp
        </a>
        <a
          href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedTitle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#0088cc] text-white px-3.5 py-1.5 hover:opacity-90 transition"
        >
          Telegram
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#111315] text-white px-3.5 py-1.5 hover:opacity-90 transition"
        >
          X
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full bg-[#0A66C2] text-white px-3.5 py-1.5 hover:opacity-90 transition"
        >
          LinkedIn
        </a>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-slate-700 hover:border-emerald-300 cursor-pointer transition"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-[#059669]" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? "Copied" : "Copy Link"}
        </button>
      </div>
    </div>
  );
}

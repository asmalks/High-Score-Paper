"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

/** Opens the device share sheet where available, otherwise copies the link. */
export function ShareButton({ title, text, url, className = "" }: { title: string; text: string; url: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // Cancelled or unsupported: fall back to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked; nothing else we can do silently.
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={`inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white hover:border-emerald-300 text-slate-800 px-4 py-2.5 text-sm font-semibold transition cursor-pointer ${className}`}
    >
      {copied ? <Check className="h-4 w-4 text-[#059669]" aria-hidden="true" /> : <Share2 className="h-4 w-4" aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Link copied" : "Share"}</span>
    </button>
  );
}

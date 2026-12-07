import { isSafeExternalUrl } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";

interface MediaRef {
  public_url?: string | null;
  alt_text?: string | null;
}

interface AdData {
  id: string;
  ad_title: string;
  description?: string | null;
  destination_url: string;
  is_sponsored: boolean;
  sponsor_label?: string | null;
  desktop_media?: MediaRef | MediaRef[] | null;
}

export function AdSlot({ ad }: { ad: AdData | null }) {
  if (!ad || !isSafeExternalUrl(ad.destination_url)) return null;
  const media = Array.isArray(ad.desktop_media) ? ad.desktop_media[0] : ad.desktop_media;

  return (
    <aside
      aria-label="Sponsored placement"
      className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 space-y-2"
    >
      <div className="flex items-center justify-between">
        {ad.is_sponsored && (
          <span className="inline-block rounded border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            {ad.sponsor_label || "Sponsored"}
          </span>
        )}
        <ArrowUpRight className="h-3.5 w-3.5 text-slate-400" />
      </div>
      <a
        href={ad.destination_url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        className="block group"
      >
        {media?.public_url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={media.public_url}
            alt={media.alt_text || ad.ad_title}
            className="w-full rounded-xl object-cover max-h-48 mb-2.5"
            loading="lazy"
          />
        )}
        <div className="text-sm font-bold text-slate-900 group-hover:text-[#059669] transition">
          {ad.ad_title}
        </div>
        {ad.description && (
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">{ad.description}</p>
        )}
      </a>
    </aside>
  );
}

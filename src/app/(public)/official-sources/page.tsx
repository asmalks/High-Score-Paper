import { getActiveOfficialSources } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { ExternalLink } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Official Government Recruitment Sources",
  description: "Directory of verified official government portals and recruitment boards referenced across our platform.",
  path: "/official-sources",
});

export default async function OfficialSourcesPage() {
  const sources = await getActiveOfficialSources();

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Source Verification"
        title="Official Government Sources"
        description="We verify recruitment notices against these official government portals. Always complete applications exclusively on official domains."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Official Sources", path: "/official-sources" },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {(sources ?? []).length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            Official source directory entries added in the Admin CMS will be listed here.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(sources ?? []).map((src: { id: string; source_name: string; official_website: string; recruitment_page_url: string; notes?: string | null; states?: { name?: string | null } | null }) => (
              <div key={src.id} className="bento-card p-6 flex flex-col justify-between space-y-4 hover:border-emerald-200">
                <div className="space-y-1.5">
                  <div className="font-bold text-slate-900">{src.source_name}</div>
                  {src.states?.name && (
                    <span className="inline-block rounded-full bg-[#f8fafc] border border-slate-200 px-2.5 py-0.5 text-[11px] font-medium text-slate-600">
                      {src.states.name}
                    </span>
                  )}
                  {src.notes && <p className="text-xs text-slate-500 leading-relaxed">{src.notes}</p>}
                </div>
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 text-xs font-semibold">
                  {isSafeExternalUrl(src.official_website) && (
                    <a
                      href={src.official_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
                    >
                      Official Website <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                  {isSafeExternalUrl(src.recruitment_page_url) && (
                    <a
                      href={src.recruitment_page_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] px-3.5 py-1.5 text-[#059669] hover:bg-[#10b981] hover:text-white transition"
                    >
                      Recruitment Page <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

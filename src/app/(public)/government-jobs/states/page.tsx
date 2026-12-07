import Link from "next/link";
import { getAllStatesAndUts } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { MapPin, ArrowUpRight } from "lucide-react";

export const revalidate = 3600;

export const metadata = buildPageMetadata({
  title: "State Government & Union Territory Jobs (All 28 States & 8 UTs)",
  description: "Browse dedicated recruitment directories for all 28 Indian States and 8 Union Territories including State PSCs, Police, and Teaching.",
  path: "/government-jobs/states",
});

export default async function StatesDirectoryPage() {
  const { states, uts } = await getAllStatesAndUts();

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Regional Portals"
        title="State &amp; Union Territory Government Jobs"
        description="Select a State or Union Territory below to view its active recruitment notifications, State PSC updates, and department vacancies."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Government Jobs", path: "/government-jobs" },
          { name: "States & UTs", path: "/government-jobs/states" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-12">
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">28 Indian States</h2>
            <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 tabular-nums">
              {states.length} States
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {states.map((s: { slug: string; name: string; psc_name?: string | null }) => (
              <Link
                key={s.slug}
                href={`/government-jobs/states/${s.slug}`}
                className="bento-card p-5 hover:border-emerald-200 transition flex items-start justify-between gap-3 group"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <MapPin className="h-4 w-4 text-[#059669] shrink-0 mt-1" />
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-sm truncate group-hover:text-[#059669] transition">
                      {s.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 truncate">
                      {s.psc_name || "State Govt Recruitment"}
                    </div>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#059669] shrink-0 mt-0.5 transition" />
              </Link>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-slate-900">8 Union Territories</h2>
            <span className="rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-500 tabular-nums">
              {uts.length} UTs
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {uts.map((ut: { slug: string; name: string; authority_name?: string | null }) => (
              <Link
                key={ut.slug}
                href={`/government-jobs/union-territories/${ut.slug}`}
                className="bento-card p-5 hover:border-emerald-200 transition flex items-start justify-between gap-3 group"
              >
                <div className="min-w-0">
                  <div className="font-bold text-slate-900 text-sm truncate group-hover:text-[#059669] transition">
                    {ut.name}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate">
                    {ut.authority_name || "UT Administration"}
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 text-slate-400 group-hover:text-[#059669] shrink-0 mt-0.5 transition" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

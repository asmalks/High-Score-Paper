import Link from "next/link";
import { getPublishedCurrentAffairs } from "@/lib/data/public-queries";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Current Affairs for Government Exams",
  description: "Daily current affairs, newspaper analysis, and monthly revision archives for UPSC, SSC, Banking, and State PSC.",
  path: "/current-affairs",
});

export default async function CurrentAffairsHubPage() {
  const supabase = createSupabasePublicClient();
  const [items, { data: months }] = await Promise.all([
    getPublishedCurrentAffairs({ limit: 20 }),
    supabase
      ? supabase
          .from("monthly_current_affairs")
          .select("id, year, month, title")
          .eq("publication_status", "published")
          .order("year", { ascending: false })
          .order("month", { ascending: false })
          .limit(12)
      : Promise.resolve({ data: getPreviewDb().monthly_current_affairs as Array<{ id: string; year: number; month: number; title: string }> }),
  ]);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Daily Briefing"
        title="Current Affairs &amp; Editorial Analysis"
        description="Exam-oriented national, international, economy, science, and government scheme updates with clear source attribution."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Current Affairs", path: "/current-affairs" },
        ]}
      >
        <div className="flex flex-wrap gap-2 pt-1">
          <Link href="/current-affairs/daily" className="rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-1.5 text-xs font-semibold transition">
            Daily Current Affairs Feed
          </Link>
          {(months ?? []).map((m) => (
            <Link
              key={m.id}
              href={`/current-affairs/${m.year}/${String(m.month).padStart(2, "0")}`}
              className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
            >
              {m.title}
            </Link>
          ))}
        </div>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-5">
            {items.length === 0 ? (
              <div className="bento-card p-10 text-center text-sm text-slate-500">
                No current affairs entries have been published yet.
              </div>
            ) : (
              items.map((ca: {
                id: string;
                title: string;
                slug: string;
                affairs_date: string;
                entry_type: string;
                short_explanation: string;
                exam_relevance?: string | null;
                current_affairs_categories?: { name?: string | null } | null;
              }) => (
                <article key={ca.id} className="bento-card p-6 space-y-3 group hover:border-emerald-200">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-500 tabular-nums">{ca.affairs_date}</span>
                      {ca.current_affairs_categories?.name && (
                        <span className="rounded-full bg-[#f8fafc] border border-slate-200 px-2.5 py-0.5 text-slate-700 font-medium">
                          {ca.current_affairs_categories.name}
                        </span>
                      )}
                      <span className="rounded-full bg-[#ecfdf5] px-2.5 py-0.5 text-[11px] text-[#059669] font-semibold uppercase">
                        {ca.entry_type.replace("_", " ")}
                      </span>
                    </div>
                    <Link
                      href={`/current-affairs/${ca.slug}`}
                      aria-label={`Read ${ca.title}`}
                      className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center transition"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">
                    <Link href={`/current-affairs/${ca.slug}`} className="hover:text-[#059669] transition">
                      {ca.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-500 leading-relaxed">{ca.short_explanation}</p>
                  {ca.exam_relevance && (
                    <div className="text-xs font-medium text-slate-500 pt-1">
                      Exam Relevance: <span className="text-slate-700">{ca.exam_relevance}</span>
                    </div>
                  )}
                </article>
              ))
            )}
          </div>

          <aside>
            <LeadCaptureForm compact heading="Current Affairs & GS Mentorship" />
          </aside>
        </div>
      </div>
    </div>
  );
}

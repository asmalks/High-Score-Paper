import Link from "next/link";
import { getPublishedCurrentAffairs } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 180;

export const metadata = buildPageMetadata({
  title: "Daily Current Affairs",
  description: "Date-wise daily current affairs briefings for competitive government examinations.",
  path: "/current-affairs/daily",
});

export default async function DailyCurrentAffairsPage() {
  const items = await getPublishedCurrentAffairs({ limit: 30 });

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Daily Briefing"
        title="Daily Current Affairs"
        description="Latest daily developments curated for government examination preparation."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Current Affairs", path: "/current-affairs" },
          { name: "Daily", path: "/current-affairs/daily" },
        ]}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {items.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No daily current affairs published yet.
          </div>
        ) : (
          <div className="space-y-4">
            {items.map((ca: { id: string; title: string; slug: string; affairs_date: string; short_explanation: string }) => (
              <article key={ca.id} className="bento-card p-6 flex items-start justify-between gap-4 group hover:border-emerald-200">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-[#059669] tabular-nums">{ca.affairs_date}</div>
                  <h2 className="text-lg font-bold text-slate-900">
                    <Link href={`/current-affairs/${ca.slug}`} className="hover:text-[#059669] transition">
                      {ca.title}
                    </Link>
                  </h2>
                  <p className="text-sm text-slate-500 leading-relaxed">{ca.short_explanation}</p>
                </div>
                <Link
                  href={`/current-affairs/${ca.slug}`}
                  aria-label={`Read ${ca.title}`}
                  className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center shrink-0 transition"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

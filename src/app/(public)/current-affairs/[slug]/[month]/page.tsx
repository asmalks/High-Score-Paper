import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublishedCurrentAffairs } from "@/lib/data/public-queries";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string; month: string }> }) {
  const { slug: year, month } = await params;
  return buildPageMetadata({
    title: `Current Affairs Archive — ${month}/${year}`,
    description: `Monthly current affairs compilation and daily updates for ${month}/${year}.`,
    path: `/current-affairs/${year}/${month}`,
  });
}

export default async function MonthlyCurrentAffairsPage({
  params,
}: {
  params: Promise<{ slug: string; month: string }>;
}) {
  const { slug: yearStr, month: monthStr } = await params;
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!/^\d{4}$/.test(yearStr) || !Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    notFound();
  }

  const supabase = createSupabasePublicClient();
  const [{ data: monthlyDoc }, dailyItems] = await Promise.all([
    supabase
      ? supabase
          .from("monthly_current_affairs")
          .select("*")
          .eq("year", year)
          .eq("month", month)
          .eq("publication_status", "published")
          .maybeSingle()
      : Promise.resolve({
          data:
            getPreviewDb().monthly_current_affairs.find(
              (m) => Number(m.year) === year && Number(m.month) === month
            ) ?? null,
        }),
    getPublishedCurrentAffairs({ year, month, limit: 60 }),
  ]);

  const monthLabel = new Date(year, month - 1, 1).toLocaleString("en-IN", { month: "long", year: "numeric" });

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <Breadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Current Affairs", path: "/current-affairs" },
          { name: monthLabel, path: `/current-affairs/${yearStr}/${monthStr}` },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <header className="bento-card p-6 sm:p-8 space-y-2">
          <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Monthly Archive
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900">
            {monthlyDoc?.title ? String(monthlyDoc.title) : `Current Affairs — ${monthLabel}`}
          </h1>
          <p className="text-sm text-slate-500">Permanent monthly current affairs compilation.</p>
        </header>

        {monthlyDoc?.summary_html && (
          <section className="bento-card p-6 sm:p-8">
            <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(monthlyDoc.summary_html)) }} />
          </section>
        )}

        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-900">Daily Entries in {monthLabel}</h2>
          {dailyItems.length === 0 ? (
            <div className="bento-card p-8 text-center text-sm text-slate-500">No entries recorded for this month.</div>
          ) : (
            <div className="space-y-3">
              {dailyItems.map((ca: { id: string; title: string; slug: string; affairs_date: string; short_explanation: string }) => (
                <article key={ca.id} className="bento-card p-5 hover:border-emerald-200">
                  <div className="text-xs font-semibold text-[#059669] tabular-nums">{ca.affairs_date}</div>
                  <h3 className="font-bold text-slate-900 mt-1">
                    <Link href={`/current-affairs/${ca.slug}`} className="hover:text-[#059669] transition">{ca.title}</Link>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">{ca.short_explanation}</p>
                </article>
            ))}
          </div>
          )}
        </section>
      </div>
    </div>
  );
}

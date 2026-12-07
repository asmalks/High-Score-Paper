import Link from "next/link";
import { getPublishedArticles } from "@/lib/data/public-queries";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Articles, Preparation Strategies & Guides",
  description: "Original government exam preparation strategies, subject-wise learning guides, booklists, and career guidance.",
  path: "/articles",
});

export default async function ArticlesIndexPage() {
  const supabase = createSupabasePublicClient();
  const [articles, { data: categories }] = await Promise.all([
    getPublishedArticles(undefined, 30),
    supabase
      ? supabase.from("article_categories").select("id, name, slug").eq("is_active", true).order("sort_order")
      : Promise.resolve({ data: getPreviewDb().article_categories as Array<{ id: string; name: string; slug: string }> }),
  ]);

  const tints = ["bg-[#ecfdf5]", "bg-[#eff6ff]", "bg-[#fefce8]"];

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Resources"
        title="Articles &amp; Preparation Guides"
        description="Actionable preparation strategies, subject guides, time management plans, and exam analysis."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Articles & Guides", path: "/articles" },
        ]}
      >
        {(categories ?? []).length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {(categories ?? []).map((c) => (
              <Link
                key={c.id}
                href={`/articles/category/${c.slug}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
              >
                {c.name}
              </Link>
            ))}
          </div>
        )}
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {articles.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No articles published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art: {
              id: string;
              title: string;
              slug: string;
              excerpt: string;
              reading_time_minutes?: number | null;
              article_categories?: { name?: string | null } | null;
            }, idx: number) => (
              <article key={art.id} className="bento-card overflow-hidden flex flex-col justify-between group hover:border-emerald-200">
                <div className={`h-24 p-5 flex items-start justify-between ${tints[idx % tints.length]}`}>
                  {art.article_categories?.name ? (
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-700 shadow-2xs">
                      {art.article_categories.name}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-700">Guide</span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <h2 className="text-lg font-bold text-slate-900 leading-snug">
                      <Link href={`/articles/${art.slug}`} className="hover:text-[#059669] transition">
                        {art.title}
                      </Link>
                    </h2>
                    <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{art.excerpt}</p>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-500 font-medium">
                      {art.reading_time_minutes ? `${art.reading_time_minutes} min read` : "Guide"}
                    </span>
                    <Link
                      href={`/articles/${art.slug}`}
                      aria-label={`Read ${art.title}`}
                      className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center transition"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

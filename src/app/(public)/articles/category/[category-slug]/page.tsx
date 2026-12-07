import Link from "next/link";
import { getPublishedArticles } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { ArrowUpRight } from "lucide-react";

export const revalidate = 300;

function titleFromSlug(slug: string) {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export async function generateMetadata({ params }: { params: Promise<{ "category-slug": string }> }) {
  const { "category-slug": slug } = await params;
  const label = titleFromSlug(slug);
  return buildPageMetadata({
    title: `${label} — Articles & Guides`,
    description: `Browse government exam articles and guides under ${label}.`,
    path: `/articles/category/${slug}`,
  });
}

export default async function ArticleCategoryPage({ params }: { params: Promise<{ "category-slug": string }> }) {
  const { "category-slug": slug } = await params;
  const label = titleFromSlug(slug);
  const articles = await getPublishedArticles(slug, 30);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Article Category"
        title={label}
        description={`Curated guides and strategies under ${label}.`}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Articles", path: "/articles" },
          { name: label, path: `/articles/category/${slug}` },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {articles.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No published articles in this category yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((art: { id: string; title: string; slug: string; excerpt: string }) => (
              <article key={art.id} className="bento-card p-6 flex flex-col justify-between space-y-4 group hover:border-emerald-200">
                <div className="space-y-2">
                  <h2 className="text-lg font-bold text-slate-900 leading-snug">
                    <Link href={`/articles/${art.slug}`} className="hover:text-[#059669] transition">
                      {art.title}
                    </Link>
                  </h2>
                  <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">{art.excerpt}</p>
                </div>
                <div className="pt-3 border-t border-slate-100 flex justify-end">
                  <Link
                    href={`/articles/${art.slug}`}
                    aria-label={`Read ${art.title}`}
                    className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center transition"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

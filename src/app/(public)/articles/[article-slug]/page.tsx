import { notFound } from "next/navigation";
import { getArticleBySlug, getActiveAdvertisement, getSiteSettings } from "@/lib/data/public-queries";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata, buildCanonicalUrl, buildJsonLdArticle } from "@/lib/seo/metadata";
import { sanitizeRichHtml, extractHeadingsAndAddIds } from "@/lib/security/sanitize";
import { ShareControls } from "@/components/public/ShareControls";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { AdSlot } from "@/components/public/AdSlot";
import { PromoBanner } from "@/components/public/PromoBanner";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ "article-slug": string }> }) {
  const { "article-slug": slug } = await params;
  const data = await getArticleBySlug(slug);
  if (!data) return {};
  const art = data.article;
  return buildPageMetadata({
    title: String(art.title),
    description: String(art.excerpt || art.title),
    path: `/articles/${art.slug}`,
    seoTitle: art.seo_title as string | null,
    metaDescription: art.meta_description as string | null,
    canonicalUrl: art.canonical_url as string | null,
    robotsDirective: art.robots_directive as string | null,
  });
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ "article-slug": string }> }) {
  const { "article-slug": slug } = await params;
  const [data, articleAd, settings] = await Promise.all([
    getArticleBySlug(slug),
    getActiveAdvertisement("article_ad"),
    getSiteSettings(),
  ]);

  if (!data) notFound();
  const { article, faqs } = data;

  const sanitized = sanitizeRichHtml(String(article.body_html ?? ""));
  const { html: bodyWithIds, headings } = extractHeadingsAndAddIds(sanitized);

  const jsonLd = buildJsonLdArticle({
    type: "Article",
    headline: String(article.title),
    description: String(article.excerpt || article.title),
    path: `/articles/${article.slug}`,
    publishedAt: article.published_at as string | null,
    updatedAt: article.updated_at as string | null,
    authorName: article.authors?.name ? String(article.authors.name) : null,
    siteName: settings.site_name,
  });

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <Breadcrumb
          items={[
            { name: "Home", path: "/" },
            { name: "Articles", path: "/articles" },
            { name: String(article.title), path: `/articles/${article.slug}` },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <article className="lg:col-span-2 space-y-6">
            <header className="bento-card p-6 sm:p-8 space-y-3">
              {article.article_categories?.name && (
                <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-xs font-semibold">
                  {String(article.article_categories.name)}
                </span>
              )}
              <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{String(article.title)}</h1>
              {article.excerpt && <p className="text-base text-slate-500 leading-relaxed">{String(article.excerpt)}</p>}
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-3 border-t border-slate-100">
                <span>By <strong className="text-slate-800">{String(article.authors?.name || "Editorial Team")}</strong></span>
                {article.published_at && <span>Published: {new Date(String(article.published_at)).toLocaleDateString("en-IN")}</span>}
                {article.updated_at && <span>Updated: {new Date(String(article.updated_at)).toLocaleDateString("en-IN")}</span>}
              </div>
            </header>

            {headings.length > 0 && (
              <nav aria-label="Table of Contents" className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 space-y-2.5">
                <div className="text-sm font-bold text-slate-900">Table of Contents</div>
                <ul className="space-y-1.5 text-sm">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "pl-4" : ""}>
                      <a href={`#${h.id}`} className="text-[#059669] hover:underline font-medium">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            )}

            <section className="bento-card p-6 sm:p-8">
              <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: bodyWithIds }} />
            </section>

            <PromoBanner />
            <ShareControls title={String(article.title)} url={buildCanonicalUrl(`/articles/${article.slug}`)} />
            <FaqAccordion faqs={faqs} />
          </article>

          <aside className="space-y-6">
            <LeadCaptureForm compact heading="Want Personalised Exam Strategy?" />
            <AdSlot ad={articleAd} />
          </aside>
        </div>
      </div>
    </div>
  );
}

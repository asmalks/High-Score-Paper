import { notFound } from "next/navigation";
import { getCurrentAffairsBySlug } from "@/lib/data/public-queries";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata, buildCanonicalUrl, buildJsonLdArticle, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ShareControls } from "@/components/public/ShareControls";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getCurrentAffairsBySlug(slug);
  if (!data) return {};
  return buildPageMetadata({
    title: String(data.title),
    description: String(data.short_explanation || data.title),
    path: `/current-affairs/${data.slug}`,
    seoTitle: data.seo_title as string | null,
    metaDescription: data.meta_description as string | null,
    canonicalUrl: data.canonical_url as string | null,
    robotsDirective: data.robots_directive as string | null,
  });
}

export default async function CurrentAffairsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ca = await getCurrentAffairsBySlug(slug);
  if (!ca) notFound();

  const jsonLd = buildJsonLdArticle({
    type: "NewsArticle",
    headline: String(ca.title),
    description: String(ca.short_explanation || ca.title),
    path: `/current-affairs/${ca.slug}`,
    publishedAt: ca.published_at as string | null,
    updatedAt: ca.updated_at as string | null,
    authorName: ca.authors?.name ? String(ca.authors.name) : null,
  });

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

        <Breadcrumb
          items={[
            { name: "Home", path: "/" },
            { name: "Current Affairs", path: "/current-affairs" },
            { name: String(ca.title), path: `/current-affairs/${ca.slug}` },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <article className="lg:col-span-2 space-y-6">
            <header className="bento-card p-6 sm:p-8 space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="text-[#059669] tabular-nums">{String(ca.affairs_date)}</span>
                {ca.current_affairs_categories?.name && (
                  <span className="rounded-full bg-[#f8fafc] border border-slate-200 px-3 py-0.5 text-slate-700">
                    {String(ca.current_affairs_categories.name)}
                  </span>
                )}
              </div>
              <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{String(ca.title)}</h1>
              <p className="text-base text-slate-500 leading-relaxed">{String(ca.short_explanation ?? "")}</p>
              {ca.exam_relevance && (
                <div className="rounded-xl bg-[#ecfdf5] border border-emerald-200/70 p-3.5 text-xs text-emerald-900">
                  <strong>Examination Relevance:</strong> {String(ca.exam_relevance)}
                </div>
              )}
            </header>

            {ca.body_html && (
              <section className="bento-card p-6 sm:p-8">
                <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(ca.body_html)) }} />
              </section>
            )}

            {ca.related_static_gk && (
              <section className="bento-card p-6 space-y-2 bg-[#eff6ff]/60 border-blue-100">
                <h2 className="text-base font-bold text-slate-900">Related Static GK</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{String(ca.related_static_gk)}</p>
              </section>
            )}

            {ca.source_attribution && (
              <div className="text-xs text-slate-500 px-1">
                Source Reference:{" "}
                {isSafeExternalUrl(ca.source_url as string | null) ? (
                  <a href={String(ca.source_url)} target="_blank" rel="noopener noreferrer" className="text-[#059669] font-semibold underline">
                    {String(ca.source_attribution)}
                  </a>
                ) : (
                  String(ca.source_attribution)
                )}
              </div>
            )}

            <ShareControls title={String(ca.title)} url={buildCanonicalUrl(`/current-affairs/${ca.slug}`)} />
          </article>

          <aside>
            <LeadCaptureForm compact heading="Need Daily GS Preparation Guidance?" />
          </aside>
        </div>
      </div>
    </div>
  );
}

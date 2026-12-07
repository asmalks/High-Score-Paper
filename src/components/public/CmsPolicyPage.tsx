import { getCmsPageBySlug, getSiteSettings } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateCmsPolicyMetadata(slug: string, fallbackTitle: string, fallbackDesc: string) {
  const [page, settings] = await Promise.all([getCmsPageBySlug(slug), getSiteSettings()]);
  return buildPageMetadata({
    title: page?.title || fallbackTitle,
    description: page?.summary || fallbackDesc,
    path: `/${slug}`,
    seoTitle: page?.seo_title,
    metaDescription: page?.meta_description,
    canonicalUrl: page?.canonical_url,
    robotsDirective: page?.robots_directive,
    siteName: settings.site_name,
  });
}

export async function CmsPolicyPage({
  slug,
  fallbackTitle,
  fallbackBodyHtml,
}: {
  slug: string;
  fallbackTitle: string;
  fallbackBodyHtml: string;
}) {
  const page = await getCmsPageBySlug(slug);
  const title = page?.title || fallbackTitle;
  const bodyHtml = page?.body_html || fallbackBodyHtml;

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Editorial & Policy"
        title={title}
        description={page?.summary}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: title, path: `/${slug}` },
        ]}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <article className="bento-card p-6 sm:p-9">
          <div
            className="prose-editorial text-sm sm:text-base"
            dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(bodyHtml) }}
          />
        </article>
      </div>
    </div>
  );
}

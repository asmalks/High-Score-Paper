import { notFound } from "next/navigation";
import { getStudyMaterialBySlug } from "@/lib/data/public-queries";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata, buildCanonicalUrl, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { ShareControls } from "@/components/public/ShareControls";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { FileDown } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ "resource-slug": string }> }) {
  const { "resource-slug": slug } = await params;
  const data = await getStudyMaterialBySlug(slug);
  if (!data) return {};
  return buildPageMetadata({
    title: String(data.title),
    description: String(data.description ?? ""),
    path: `/study-materials/${data.slug}`,
    seoTitle: data.seo_title as string | null,
    metaDescription: data.meta_description as string | null,
    canonicalUrl: data.canonical_url as string | null,
    robotsDirective: data.robots_directive as string | null,
  });
}

export default async function StudyMaterialDetailPage({ params }: { params: Promise<{ "resource-slug": string }> }) {
  const { "resource-slug": slug } = await params;
  const material = await getStudyMaterialBySlug(slug);
  if (!material) notFound();

  const fileUrl = material.media_assets?.public_url || material.external_file_url;

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Breadcrumb
          items={[
            { name: "Home", path: "/" },
            { name: "Study Materials", path: "/study-materials" },
            { name: String(material.title), path: `/study-materials/${material.slug}` },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <article className="lg:col-span-2 space-y-6">
            <header className="bento-card p-6 sm:p-8 space-y-3">
              <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-xs font-semibold">
                {String(material.resource_category)}
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900 leading-tight">{String(material.title)}</h1>
              <p className="text-sm sm:text-base text-slate-500 leading-relaxed">{String(material.description ?? "")}</p>
              <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-2">
                <span>Language: <strong className="text-slate-700">{String(material.language_label ?? "English")}</strong></span>
                {material.source_attribution && <span>Source: {String(material.source_attribution)}</span>}
                {material.updated_at && <span>Updated: {new Date(String(material.updated_at)).toLocaleDateString("en-IN")}</span>}
              </div>
              {isSafeExternalUrl(fileUrl as string | null) && (
                <div className="pt-2">
                  <a
                    href={String(fileUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-6 py-2.5 text-sm font-semibold transition"
                  >
                    <FileDown className="h-4 w-4" /> Download / View {String(material.file_type || "PDF")}
                  </a>
                </div>
              )}
            </header>

            {material.content_html && (
              <section className="bento-card p-6 sm:p-8">
                <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(material.content_html)) }} />
              </section>
            )}

            <ShareControls title={String(material.title)} url={buildCanonicalUrl(`/study-materials/${material.slug}`)} />
          </article>

          <aside className="space-y-6">
            <LeadCaptureForm compact heading="Need Structured Notes & Coaching?" defaultExam={material.exams?.title ? String(material.exams.title) : ""} />
          </aside>
        </div>
      </div>
    </div>
  );
}

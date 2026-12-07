import { notFound } from "next/navigation";
import { getPublishedQuestionPapers, getExamBySlug } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { FileDown } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const ex = await getExamBySlug(slug);
  if (!ex) return {};
  return buildPageMetadata({
    title: `${ex.exam.title} Previous-Year Question Papers`,
    description: `Download ${ex.exam.title} previous-year question papers and official answer keys.`,
    path: `/previous-papers/${slug}`,
  });
}

export default async function ExamPreviousPapersPage({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const examData = await getExamBySlug(slug);
  if (!examData) notFound();

  const papers = await getPublishedQuestionPapers(slug);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="PYQ Archive"
        title={`${examData.exam.title} — Previous Papers`}
        description="Year-wise question papers and official answer keys."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Previous Papers", path: "/previous-papers" },
          { name: examData.exam.title, path: `/previous-papers/${slug}` },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {papers.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No question papers have been uploaded for {examData.exam.title} yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {papers.map((paper: {
              id: string;
              title: string;
              exam_year: number;
              paper_type: string;
              language_label: string;
              question_paper_files?: Array<{ id: string; file_label: string; external_url?: string | null; media_assets?: { public_url?: string | null } | null }>;
            }) => (
              <article key={paper.id} className="bento-card p-6 space-y-4 hover:border-emerald-200">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-[#059669]">{paper.paper_type}</span>
                  <span className="rounded-full bg-[#f8fafc] border border-slate-200 px-2.5 py-0.5 text-slate-700 tabular-nums">
                    {paper.exam_year}
                  </span>
                </div>
                <h2 className="font-bold text-slate-900 text-lg">{paper.title}</h2>
                <div className="flex flex-wrap gap-2">
                  {(paper.question_paper_files ?? []).map((f) => {
                    const url = f.media_assets?.public_url || f.external_url;
                    if (!url || !isSafeExternalUrl(url)) return null;
                    return (
                      <a
                        key={f.id}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-1.5 text-xs font-semibold transition"
                      >
                        <FileDown className="h-3.5 w-3.5" /> {f.file_label}
                      </a>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

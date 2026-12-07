import Link from "next/link";
import { getPublishedQuestionPapers, getPublishedExams } from "@/lib/data/public-queries";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { FileDown } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Previous-Year Question Papers Library (PYQs)",
  description: "Download official previous-year question papers and answer keys organised by examination, year, stage, and language.",
  path: "/previous-papers",
});

export default async function PreviousPapersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const year = typeof sp.year === "string" && sp.year ? Number(sp.year) : undefined;
  const [papers, exams] = await Promise.all([
    getPublishedQuestionPapers(undefined, year),
    getPublishedExams({}),
  ]);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="PYQ Archive"
        title="Previous-Year Question Papers"
        description="Browse verified previous-year question papers and official answer keys organized by examination and year."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Previous Papers", path: "/previous-papers" },
        ]}
      >
        {exams.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {exams.map((ex: { id: string; title: string; slug: string }) => (
              <Link
                key={ex.id}
                href={`/previous-papers/${ex.slug}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
              >
                {ex.title}
              </Link>
            ))}
          </div>
        )}
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {papers.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No previous-year question papers published yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {papers.map((paper: {
              id: string;
              title: string;
              exam_year: number;
              paper_type: string;
              language_label: string;
              description?: string | null;
              exams?: { title?: string; slug?: string } | null;
              question_paper_files?: Array<{ id: string; file_label: string; external_url?: string | null; is_download_allowed: boolean; media_assets?: { public_url?: string | null } | null }>;
            }) => (
              <article key={paper.id} className="bento-card p-6 flex flex-col justify-between space-y-4 hover:border-emerald-200">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#059669]">{paper.exams?.title || "Competitive Exam"}</span>
                    <span className="rounded-full bg-[#f8fafc] border border-slate-200 px-2.5 py-0.5 text-slate-700 tabular-nums">
                      {paper.exam_year}
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-slate-900 leading-snug">{paper.title}</h2>
                  <div className="text-xs text-slate-500">
                    {paper.paper_type} · {paper.language_label}
                  </div>
                  {paper.description && <p className="text-xs text-slate-500 leading-relaxed">{paper.description}</p>}
                </div>
                {(paper.question_paper_files ?? []).length > 0 && (
                  <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2">
                    {(paper.question_paper_files ?? []).map((f) => {
                      const url = f.media_assets?.public_url || f.external_url;
                      if (!url || !isSafeExternalUrl(url)) return null;
                      return (
                        <a
                          key={f.id}
                          href={url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#ecfdf5] border border-emerald-200 px-3.5 py-1.5 text-xs font-semibold text-[#059669] hover:bg-[#10b981] hover:text-white transition"
                        >
                          <FileDown className="h-3.5 w-3.5" /> {f.file_label}
                        </a>
                      );
                    })}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

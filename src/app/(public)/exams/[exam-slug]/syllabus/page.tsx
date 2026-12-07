import Link from "next/link";
import { notFound } from "next/navigation";
import { getSyllabusForExam } from "@/lib/data/public-queries";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { FileDown, BookOpen, Info } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const data = await getSyllabusForExam(slug);
  if (!data) return {};
  return buildPageMetadata({
    title: `${data.exam.title} Syllabus — Subject & Topic-wise Breakdown`,
    description: `Complete subject-wise, unit-wise, and topic-wise syllabus for ${data.exam.title} with official syllabus PDF reference.`,
    path: `/exams/${data.exam.slug}/syllabus`,
  });
}

export default async function ExamSyllabusPage({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const data = await getSyllabusForExam(slug);
  if (!data) notFound();

  const { exam, activeSyllabus, subjects } = data;
  const pdfUrl = activeSyllabus?.media_assets?.public_url || activeSyllabus?.official_pdf_url;

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <Breadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
          { name: String(exam.title), path: `/exams/${exam.slug}` },
          { name: "Syllabus", path: `/exams/${exam.slug}/syllabus` },
        ]}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <header className="bento-card p-6 sm:p-8 space-y-4">
          <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Syllabus Overview
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900">{String(exam.title)} Syllabus</h1>
          {activeSyllabus ? (
            <>
              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                <span className="rounded-full bg-[#f8fafc] border border-slate-200 text-slate-700 px-3 py-1 font-semibold">
                  Version: {String(activeSyllabus.version_label)}
                </span>
                {activeSyllabus.official_syllabus_reference && (
                  <span>Official Reference: {String(activeSyllabus.official_syllabus_reference)}</span>
                )}
              </div>

              {activeSyllabus.editorial_disclaimer && (
                <div className="rounded-2xl border border-amber-200/80 bg-[#fefce8] p-4 text-xs text-amber-900 flex gap-2.5">
                  <Info className="h-4 w-4 shrink-0 text-amber-700" />
                  <span>
                    <strong>Editorial Note:</strong> {String(activeSyllabus.editorial_disclaimer)}
                  </span>
                </div>
              )}

              {isSafeExternalUrl(pdfUrl as string | null) && (
                <a
                  href={String(pdfUrl)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  <FileDown className="h-4 w-4" /> Official Syllabus PDF
                </a>
              )}
            </>
          ) : (
            <p className="text-sm text-slate-500">Syllabus details for this examination have not been published yet.</p>
          )}
        </header>

        {activeSyllabus?.overview_html && (
          <section className="bento-card p-6 sm:p-8">
            <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(activeSyllabus.overview_html)) }} />
          </section>
        )}

        {subjects.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {subjects.map((sub: {
              id: string;
              title: string;
              slug: string;
              description?: string | null;
              syllabus_topics?: Array<{ id: string; title: string; slug: string }>;
            }) => (
              <div key={sub.id} className="bento-card p-6 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-[#059669]" />
                    <Link href={`/exams/${exam.slug}/syllabus/${sub.slug}`} className="hover:text-[#059669] transition">
                      {sub.title}
                    </Link>
                  </h2>
                </div>
                {sub.description && <p className="text-xs text-slate-500">{sub.description}</p>}
                {(sub.syllabus_topics ?? []).length > 0 && (
                  <ul className="space-y-1.5 text-sm border-t border-slate-100 pt-3">
                    {(sub.syllabus_topics ?? []).map((topic) => (
                      <li key={topic.id}>
                        <Link
                          href={`/exams/${exam.slug}/syllabus/${sub.slug}/${topic.slug}`}
                          className="text-slate-700 hover:text-[#059669] hover:underline"
                        >
                          • {topic.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
                <Link
                  href={`/exams/${exam.slug}/syllabus/${sub.slug}`}
                  className="inline-block text-xs font-semibold text-[#059669] hover:underline"
                >
                  Explore Subject Breakdown →
                </Link>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}

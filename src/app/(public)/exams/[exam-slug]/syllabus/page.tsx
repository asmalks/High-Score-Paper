import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileDown, Info } from "lucide-react";
import { getSyllabusTracker } from "@/lib/data/syllabus-tracker";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { SyllabusTracker } from "@/components/public/SyllabusTracker";
import { ReportIssueButton } from "@/components/public/ReportIssueButton";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { formatUpdatedLabel } from "@/lib/notifications/status";

export const revalidate = 300;

type Params = Promise<{ "exam-slug": string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { "exam-slug": slug } = await params;
  const data = await getSyllabusTracker(slug);
  if (!data) return {};
  const name = data.exam.shortName ?? data.exam.title;
  const stages = data.syllabuses.map((s) => s.stageName).filter(Boolean);
  return buildPageMetadata({
    title: `${name} Syllabus ${new Date().getFullYear()}: ${stages.length ? `${stages.join(" & ")} ` : ""}Topic-wise, with Tracker`,
    description: `Complete ${data.exam.title} syllabus, subject by subject and topic by topic${
      stages.length ? ` for ${stages.join(" and ")}` : ""
    }, with the official syllabus PDF. Tick topics as you finish them and see your progress.`,
    path: `/exams/${data.exam.slug}/syllabus`,
  });
}

export default async function ExamSyllabusPage({ params }: { params: Params }) {
  const { "exam-slug": slug } = await params;
  const data = await getSyllabusTracker(slug);
  if (!data) notFound();

  const { exam, syllabuses } = data;
  const name = exam.shortName ?? exam.title;
  const pdfs = syllabuses.filter((s) => isSafeExternalUrl(s.pdfUrl));
  const latestUpdate = syllabuses
    .map((s) => s.updatedAt)
    .filter((d): d is string => Boolean(d))
    .sort()
    .at(-1);
  const disclaimer = syllabuses.find((s) => s.disclaimer)?.disclaimer;

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={`${exam.title} Syllabus`}
        description={
          syllabuses.length > 0
            ? `Every subject and topic${syllabuses.length > 1 ? `, stage by stage` : ""}. Tick topics off as you finish them. Your progress stays on this device.`
            : null
        }
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
          { name: name, path: `/exams/${exam.slug}` },
          { name: "Syllabus", path: `/exams/${exam.slug}/syllabus` },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2 print:hidden">
          {pdfs.map((s) => (
            <a
              key={s.id}
              href={s.pdfUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2.5 text-xs font-semibold transition"
            >
              <FileDown className="h-4 w-4" /> Official PDF{pdfs.length > 1 ? `: ${s.stageName ?? s.title}` : ""}
            </a>
          ))}
          <Link
            href={`/exams/${exam.slug}`}
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
          >
            <ArrowLeft className="h-4 w-4" /> Full exam roadmap
          </Link>
          {latestUpdate && <span className="text-xs text-slate-500">{formatUpdatedLabel(latestUpdate)}</span>}
        </div>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
        {syllabuses.length === 0 ? (
          <div className="bento-card p-8 text-center space-y-2">
            <p className="text-sm font-semibold text-slate-800">The syllabus for {name} hasn&rsquo;t been added yet.</p>
            <p className="text-sm text-slate-500">
              Meanwhile, see the{" "}
              <Link href={`/exams/${exam.slug}`} className="font-semibold text-[#059669] hover:underline">
                exam roadmap
              </Link>{" "}
              for the pattern and official links.
            </p>
          </div>
        ) : (
          <>
            {disclaimer && (
              <p className="flex gap-2 rounded-2xl border border-amber-200/80 bg-[#fefce8] p-4 text-xs text-amber-900">
                <Info className="h-4 w-4 shrink-0 text-amber-700" />
                <span>
                  {disclaimer} Where they differ, the official PDF is what counts.
                </span>
              </p>
            )}

            {syllabuses.some((s) => s.overviewHtml) && (
              <section className="bento-card p-6 sm:p-8 space-y-6" aria-label="Syllabus overview">
                {syllabuses
                  .filter((s) => s.overviewHtml)
                  .map((s) => (
                    <div key={s.id} className="space-y-2">
                      {syllabuses.length > 1 && <h2 className="text-base font-bold text-slate-900">{s.stageName ?? s.title}</h2>}
                      <div
                        className="prose-editorial text-sm sm:text-base"
                        dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(s.overviewHtml)) }}
                      />
                    </div>
                  ))}
              </section>
            )}

            <SyllabusTracker
              examSlug={exam.slug}
              examTitle={name}
              syllabuses={syllabuses.map((s) => ({ ...s, overviewHtml: null }))}
            />

            <div className="bento-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
              <p className="text-sm text-slate-600">Spotted a missing topic or an outdated paper?</p>
              <ReportIssueButton
                contentType="syllabus"
                contentId={syllabuses[0].id}
                contentTitle={`${exam.title} syllabus`}
                variant="pill"
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

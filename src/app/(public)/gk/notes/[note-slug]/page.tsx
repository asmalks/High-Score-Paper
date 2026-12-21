import Link from "next/link";
import { notFound } from "next/navigation";
import { FileDown, Flame, Info } from "lucide-react";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { GkQuiz } from "@/components/public/GkQuiz";
import { GkNoteCard } from "@/components/public/GkNoteList";
import { PrintButton } from "@/components/public/PrintButton";
import { ReportIssueButton } from "@/components/public/ReportIssueButton";
import { CommunityCard } from "@/components/public/CommunityCard";
import { getGkNoteBySlug, getGkNotesFor } from "@/lib/data/gk";
import { getCommunityChannels, pickRelevantChannels } from "@/lib/data/community";
import { gkSubjectLabel, parseQuiz } from "@/lib/gk/content";
import { formatUpdatedLabel } from "@/lib/notifications/status";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";

export const revalidate = 300;

type Params = Promise<{ "note-slug": string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { "note-slug": slug } = await params;
  const note = await getGkNoteBySlug(slug);
  if (!note) return {};
  return buildPageMetadata({
    title: note.title,
    description: note.summary || `${note.title}: short revision notes with a quick check, for government exams.`,
    path: `/gk/notes/${note.slug}`,
    seoTitle: note.seoTitle,
    metaDescription: note.metaDescription,
  });
}

export default async function GkNotePage({ params }: { params: Params }) {
  const { "note-slug": slug } = await params;
  const note = await getGkNoteBySlug(slug);
  if (!note) notFound();

  const placeName = note.scope === "india" ? "India" : (note.placeName ?? "State");
  const placePath = note.scope === "india" ? "/gk/india" : note.placeSlug ? `/gk/${note.placeSlug}` : "/gk";
  const [siblings, channels] = await Promise.all([
    getGkNotesFor(note.scope, note.placeSlug ?? undefined),
    getCommunityChannels(),
  ]);
  const related = siblings
    .filter((n) => n.id !== note.id)
    .sort((a, b) => Number(b.subject === note.subject) - Number(a.subject === note.subject))
    .slice(0, 6);
  const quiz = parseQuiz(note.quizText);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={note.title}
        description={note.summary || null}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "GK library", path: "/gk" },
          { name: `${placeName} GK`, path: placePath },
          { name: note.title, path: `/gk/notes/${note.slug}` },
        ]}
      >
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">{gkSubjectLabel(note.subject)}</span>
          {isSafeExternalUrl(note.pdfUrl) ? (
            <a
              href={note.pdfUrl!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2.5 text-xs font-semibold transition print:hidden"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" /> Download PDF
            </a>
          ) : (
            <PrintButton />
          )}
          {quiz.questions.length > 0 && (
            <a
              href="#quiz-heading"
              className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition print:hidden"
            >
              Jump to the quick check
            </a>
          )}
          {note.updatedAt && <span className="text-xs text-slate-500">{formatUpdatedLabel(note.updatedAt)}</span>}
        </div>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <article className="bento-card p-5 sm:p-8">
            <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(note.bodyHtml) }} />
          </article>

          {note.mostAskedHtml && (
            <section aria-labelledby="asked-heading" className="rounded-[1.25rem] border border-amber-200 bg-[#fffbeb] p-5 sm:p-6 space-y-2">
              <h2 id="asked-heading" className="flex items-center gap-2 text-base font-bold text-amber-900">
                <Flame className="h-4 w-4" aria-hidden="true" /> Most asked in previous papers
              </h2>
              <div
                className="prose-editorial text-sm text-amber-950"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(note.mostAskedHtml) }}
              />
            </section>
          )}

          <GkQuiz questions={quiz.questions} />

          {note.sourceNote && (
            <p className="flex gap-2 text-xs text-slate-500">
              <Info className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
              <span>Sources: {note.sourceNote}</span>
            </p>
          )}

          <div className="bento-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 print:hidden">
            <p className="text-sm text-slate-600">Found a wrong fact or a missing detail?</p>
            <ReportIssueButton contentType="gk" contentId={note.id} contentTitle={note.title} variant="pill" />
          </div>
        </div>

        <aside className="space-y-6 print:hidden">
          {note.exam && (
            <section className="bento-card p-5 space-y-2">
              <h2 className="text-sm font-bold text-slate-900">Most useful for</h2>
              <Link href={`/exams/${note.exam.slug}`} className="block text-sm font-semibold text-[#059669] hover:underline">
                {note.exam.title}
              </Link>
              <Link href={`/gk/exam/${note.exam.slug}`} className="block text-xs text-slate-500 hover:text-[#059669]">
                All GK for this exam →
              </Link>
            </section>
          )}
          {related.length > 0 && (
            <section aria-labelledby="related-heading" className="space-y-3">
              <h2 id="related-heading" className="text-sm font-bold text-slate-900">
                More {placeName} GK
              </h2>
              <ul className="space-y-2">
                {related.map((n) => (
                  <li key={n.id}>
                    <GkNoteCard note={n} />
                  </li>
                ))}
              </ul>
              <Link href={placePath} className="inline-block text-xs font-semibold text-[#059669] hover:underline">
                All {placeName} GK →
              </Link>
            </section>
          )}
          <CommunityCard
            channels={pickRelevantChannels(channels, { level: note.scope, placeSlug: note.placeSlug })}
            heading="Daily GK in our groups"
          />
        </aside>
      </div>
    </div>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { ReportIssueButton } from "@/components/public/ReportIssueButton";
import { InterviewExperienceCard } from "@/components/public/InterviewExperienceCard";
import { getInterviewExperiences, getInterviewGuideBySlug, getInterviewGuides } from "@/lib/data/interview";
import { formatUpdatedLabel } from "@/lib/notifications/status";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";

export const revalidate = 300;

type Params = Promise<{ "guide-slug": string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { "guide-slug": slug } = await params;
  const guide = await getInterviewGuideBySlug(slug);
  if (!guide) return {};
  return buildPageMetadata({
    title: guide.title,
    description: guide.summary || `${guide.title}: interview preparation guide for government job candidates.`,
    path: `/interview-corner/guides/${guide.slug}`,
    seoTitle: guide.seoTitle,
    metaDescription: guide.metaDescription,
  });
}

export default async function InterviewGuidePage({ params }: { params: Params }) {
  const { "guide-slug": slug } = await params;
  const guide = await getInterviewGuideBySlug(slug);
  if (!guide) notFound();
  const [others, experiences] = await Promise.all([
    getInterviewGuides(),
    guide.exam ? getInterviewExperiences({ examSlug: guide.exam.slug, limit: 3 }) : Promise.resolve([]),
  ]);
  const more = others.filter((g) => g.id !== guide.id).slice(0, 5);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={guide.title}
        description={guide.summary || null}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Interview Corner", path: "/interview-corner" },
          { name: guide.title, path: `/interview-corner/guides/${guide.slug}` },
        ]}
      >
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          {guide.exam && (
            <Link href={`/exams/${guide.exam.slug}`} className="font-semibold text-[#059669] hover:underline">
              {guide.exam.title}
            </Link>
          )}
          {guide.updatedAt && <span>{formatUpdatedLabel(guide.updatedAt)}</span>}
        </div>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <article className="bento-card p-5 sm:p-8">
            <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(guide.bodyHtml) }} />
          </article>
          {experiences.length > 0 && (
            <section aria-labelledby="exp-heading" className="space-y-3">
              <h2 id="exp-heading" className="text-base font-bold text-slate-900">
                What candidates were asked
              </h2>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {experiences.map((x) => (
                  <li key={x.id}>
                    <InterviewExperienceCard experience={x} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          <div className="bento-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-sm text-slate-600">Something here out of date?</p>
            <ReportIssueButton contentType="other" contentId={guide.id} contentTitle={guide.title} variant="pill" />
          </div>
          <section id="mock-interview" className="scroll-mt-24">
            <LeadCaptureForm
              heading="Book a mock interview"
              subheading="Practise answering out loud before the real board. Tell us your exam and we'll call you to set a time."
              ctaLabel="Request a mock interview"
              defaultExam={guide.exam?.title ?? ""}
            />
          </section>
        </div>
        {more.length > 0 && (
          <aside className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">More guides</h2>
            <ul className="space-y-2">
              {more.map((g) => (
                <li key={g.id}>
                  <Link
                    href={`/interview-corner/guides/${g.slug}`}
                    className="block rounded-2xl border border-slate-200 bg-white p-3.5 text-sm font-semibold text-slate-900 hover:border-emerald-300 hover:text-[#059669] transition"
                  >
                    {g.title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}

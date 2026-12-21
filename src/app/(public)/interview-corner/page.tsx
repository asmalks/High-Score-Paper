import Link from "next/link";
import { ArrowRight, Mic, PenLine } from "lucide-react";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { InterviewExperienceCard } from "@/components/public/InterviewExperienceCard";
import { GUIDE_TYPE_LABEL, getInterviewExams, getInterviewExperiences, getInterviewGuides } from "@/lib/data/interview";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

const SLUG = /^[a-z0-9-]{1,120}$/;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  const exam = (await searchParams).exam;
  return buildPageMetadata({
    title: "Interview Corner: Government Job Interview Questions, Experiences and Guides",
    description:
      "Real interview experiences from candidates, the questions they were asked, and preparation guides for UPSC, state PSC, banking and other government job interviews. Book a mock interview.",
    path: "/interview-corner",
    noIndex: Boolean(exam),
  });
}

export default async function InterviewCornerPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).exam;
  const examFilter = typeof raw === "string" && SLUG.test(raw) ? raw : undefined;

  const [exams, guides, experiences] = await Promise.all([
    getInterviewExams(),
    getInterviewGuides(),
    getInterviewExperiences({ examSlug: examFilter, limit: examFilter ? 60 : 12 }),
  ]);
  const filteredExam = exams.find((e) => e.slug === examFilter);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="Prepare for the interview, not just the written exam"
        description="What candidates were actually asked, how the boards mark you, and how to prepare your application form, answers and conduct."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Interview Corner", path: "/interview-corner" },
        ]}
      >
        <div className="flex flex-wrap gap-2">
          <a
            href="#mock-interview"
            className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2.5 text-xs font-semibold transition"
          >
            <Mic className="h-4 w-4" aria-hidden="true" /> Book a mock interview
          </a>
          <Link
            href="/interview-corner/share"
            className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
          >
            <PenLine className="h-4 w-4" aria-hidden="true" /> Share your interview
          </Link>
        </div>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {exams.length > 0 && !examFilter && (
          <section aria-labelledby="exams-heading" className="space-y-4">
            <div>
              <h2 id="exams-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
                Exams with an interview
              </h2>
              <p className="text-sm text-slate-500 mt-1">Each exam&rsquo;s interview guide sits on its roadmap page.</p>
            </div>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {exams.map((e) => (
                <li key={e.id}>
                  <div className="h-full rounded-2xl border border-slate-200 bg-white p-4 space-y-2">
                    <p className="text-sm font-bold text-slate-900">{e.shortName ?? e.title}</p>
                    {e.category && <p className="text-xs text-slate-500">{e.category}</p>}
                    <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs font-semibold">
                      <Link href={`/exams/${e.slug}#interview`} className="text-[#059669] hover:underline">
                        {e.hasGuide ? "Interview guide" : "Exam roadmap"}
                      </Link>
                      <Link href={`/interview-corner?exam=${e.slug}#experiences-heading`} className="text-slate-600 hover:text-[#059669]">
                        Experiences
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}

        {guides.length > 0 && !examFilter && (
          <section aria-labelledby="guides-heading" className="space-y-4">
            <h2 id="guides-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
              Preparation guides
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {guides.map((g) => (
                <li key={g.id}>
                  <Link
                    href={`/interview-corner/guides/${g.slug}`}
                    className="group block h-full rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-300 transition"
                  >
                    <span className="inline-flex rounded-full bg-[#ecfdf5] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#047857]">
                      {GUIDE_TYPE_LABEL[g.guideType] ?? "Guide"}
                    </span>
                    <span className="mt-2 block text-sm font-bold text-slate-900 leading-snug group-hover:text-[#059669]">{g.title}</span>
                    {g.summary && <span className="mt-1 block text-xs text-slate-500 line-clamp-2">{g.summary}</span>}
                    {g.exam && <span className="mt-2 block text-[11px] text-slate-400">{g.exam.title}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="experiences-heading" className="space-y-4 scroll-mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="experiences-heading" className="text-xl font-extrabold text-slate-900 tracking-tight">
                {filteredExam ? `${filteredExam.shortName ?? filteredExam.title} interview experiences` : "Interview experiences"}
              </h2>
              <p className="text-sm text-slate-500 mt-1">Shared by candidates and checked by our editors before they go live.</p>
            </div>
            {examFilter && (
              <Link href="/interview-corner#experiences-heading" className="text-xs font-semibold text-[#059669] hover:underline">
                All experiences
              </Link>
            )}
          </div>
          {experiences.length > 0 ? (
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {experiences.map((x) => (
                <li key={x.id}>
                  <InterviewExperienceCard experience={x} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="bento-card p-6 text-sm text-slate-600">No experiences here yet. Yours could be the first.</div>
          )}
          <Link
            href={`/interview-corner/share${filteredExam ? `?exam=${filteredExam.slug}` : ""}`}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#059669] hover:underline"
          >
            Had your interview? Share what you were asked <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        <section id="mock-interview" className="scroll-mt-24">
          <LeadCaptureForm
            heading="Book a mock interview"
            subheading="Practise with a panel that has sat on the other side of the table. Tell us your exam and we'll call you to set a time."
            ctaLabel="Request a mock interview"
            defaultExam={filteredExam?.title ?? ""}
          />
        </section>
      </div>
    </div>
  );
}

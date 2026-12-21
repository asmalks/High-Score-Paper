import Link from "next/link";
import { notFound } from "next/navigation";
import { Info } from "lucide-react";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { InterviewExperienceCard } from "@/components/public/InterviewExperienceCard";
import { OUTCOME_LABEL, getInterviewExperienceBySlug, getInterviewExperiences, splitQuestions } from "@/lib/data/interview";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

type Params = Promise<{ "experience-slug": string }>;

function heading(x: { exam: { title: string } | null; examName: string; year: number | null }) {
  return `${x.exam?.title ?? x.examName} interview experience${x.year ? ` (${x.year})` : ""}`;
}

export async function generateMetadata({ params }: { params: Params }) {
  const { "experience-slug": slug } = await params;
  const x = await getInterviewExperienceBySlug(slug);
  if (!x) return {};
  const questions = splitQuestions(x.questionsText);
  return buildPageMetadata({
    title: `${heading(x)}: ${questions.length} questions asked`,
    description: `A candidate's ${x.exam?.title ?? x.examName} interview: the questions asked${
      questions[0] ? `, starting with "${questions[0].slice(0, 80)}"` : ""
    }, and tips for the next candidate.`,
    path: `/interview-corner/experiences/${x.slug}`,
  });
}

export default async function InterviewExperiencePage({ params }: { params: Params }) {
  const { "experience-slug": slug } = await params;
  const x = await getInterviewExperienceBySlug(slug);
  if (!x) notFound();
  const questions = splitQuestions(x.questionsText);
  const more = x.exam
    ? (await getInterviewExperiences({ examSlug: x.exam.slug, limit: 4 })).filter((e) => e.id !== x.id).slice(0, 3)
    : [];

  const facts = [
    { label: "Exam", value: x.exam?.title ?? x.examName },
    { label: "Post", value: x.postName },
    { label: "Year", value: x.year ? String(x.year) : null },
    { label: "Board", value: x.boardName },
    { label: "Duration", value: x.durationMinutes ? `About ${x.durationMinutes} minutes` : null },
    { label: "Result", value: x.outcome !== "not_shared" ? OUTCOME_LABEL[x.outcome] : null },
  ].filter((f) => f.value);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={heading(x)}
        description={`Shared by ${x.displayName ?? "a candidate"}.`}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Interview Corner", path: "/interview-corner" },
          { name: heading(x), path: `/interview-corner/experiences/${x.slug}` },
        ]}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        <div className="lg:col-span-2 space-y-6 min-w-0">
          <section aria-labelledby="q-heading" className="bento-card p-5 sm:p-7 space-y-4">
            <h2 id="q-heading" className="text-lg font-extrabold text-slate-900">
              Questions asked
            </h2>
            <ol className="space-y-2.5 list-decimal pl-5 marker:text-slate-400 marker:font-semibold">
              {questions.map((q, i) => (
                <li key={i} className="text-sm text-slate-800 leading-relaxed pl-1">
                  {q}
                </li>
              ))}
            </ol>
          </section>
          {x.experienceText && (
            <section aria-labelledby="how-heading" className="bento-card p-5 sm:p-7 space-y-3">
              <h2 id="how-heading" className="text-lg font-extrabold text-slate-900">
                How it went
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line">{x.experienceText}</p>
            </section>
          )}
          {x.tipsText && (
            <section aria-labelledby="tips-heading" className="rounded-[1.25rem] border border-emerald-200 bg-[#ecfdf5] p-5 sm:p-7 space-y-3">
              <h2 id="tips-heading" className="text-lg font-extrabold text-emerald-950">
                Tips for the next candidate
              </h2>
              <p className="text-sm text-emerald-950 leading-relaxed whitespace-pre-line">{x.tipsText}</p>
            </section>
          )}
          <p className="flex gap-2 text-xs text-slate-500">
            <Info className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            This is one candidate&rsquo;s account, checked by our editors before publishing. Boards and questions differ from one interview to the next.
          </p>
        </div>
        <aside className="space-y-6">
          <dl className="bento-card p-5 space-y-3">
            {facts.map((f) => (
              <div key={f.label}>
                <dt className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">{f.label}</dt>
                <dd className="text-sm font-semibold text-slate-900">{f.value}</dd>
              </div>
            ))}
          </dl>
          <div className="bento-card p-5 space-y-3">
            <p className="text-sm font-bold text-slate-900">Your interview coming up?</p>
            <Link
              href="/interview-corner#mock-interview"
              className="inline-flex rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2.5 text-xs font-semibold transition"
            >
              Book a mock interview
            </Link>
            <Link href="/interview-corner/share" className="block text-xs font-semibold text-[#059669] hover:underline">
              Or share your own experience →
            </Link>
          </div>
          {more.length > 0 && (
            <section className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">More from this exam</h2>
              <ul className="space-y-2">
                {more.map((e) => (
                  <li key={e.id}>
                    <InterviewExperienceCard experience={e} />
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

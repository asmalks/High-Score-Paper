import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { InterviewExperienceForm } from "@/components/public/InterviewExperienceForm";
import { getInterviewExams } from "@/lib/data/interview";
import { getPublishedExams } from "@/lib/data/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const metadata = buildPageMetadata({
  title: "Share Your Interview Experience",
  description: "Help the next candidate: share the questions you were asked in your government job interview.",
  path: "/interview-corner/share",
  noIndex: true,
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShareInterviewPage({ searchParams }: { searchParams: SearchParams }) {
  const wanted = (await searchParams).exam;
  const [interviewExams, allExams] = await Promise.all([getInterviewExams(), getPublishedExams()]);
  // Exams with an interview first, then every other exam profile.
  const seen = new Set(interviewExams.map((e) => e.id));
  const exams = [
    ...interviewExams.map((e) => ({ id: e.id, title: e.title, slug: e.slug })),
    ...allExams.filter((e) => !seen.has(e.id)).map((e) => ({ id: e.id, title: e.title, slug: e.slug })),
  ];
  const defaultExamId = typeof wanted === "string" ? (exams.find((e) => e.slug === wanted)?.id ?? "") : "";

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="Share your interview experience"
        description="The questions you were asked are the most useful thing the next candidate can read. It takes about five minutes. An editor checks every experience before it goes live."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Interview Corner", path: "/interview-corner" },
          { name: "Share your interview", path: "/interview-corner/share" },
        ]}
      />
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <InterviewExperienceForm exams={exams.map(({ id, title }) => ({ id, title }))} defaultExamId={defaultExamId} />
      </div>
    </div>
  );
}

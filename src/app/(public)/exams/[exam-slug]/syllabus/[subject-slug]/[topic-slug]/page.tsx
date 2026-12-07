import Link from "next/link";
import { notFound } from "next/navigation";
import { getSyllabusTopicDetail } from "@/lib/data/public-queries";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "exam-slug": string; "subject-slug": string; "topic-slug": string }>;
}) {
  const { "exam-slug": examSlug, "subject-slug": subjectSlug, "topic-slug": topicSlug } = await params;
  const data = await getSyllabusTopicDetail(examSlug, subjectSlug, topicSlug);
  if (!data) return {};
  return buildPageMetadata({
    title: `${String(data.topic.title)} — ${String(data.exam.title)} Syllabus`,
    description: `Detailed topic concepts, formulas, common question types, and study resources for ${String(data.topic.title)}.`,
    path: `/exams/${examSlug}/syllabus/${subjectSlug}/${topicSlug}`,
  });
}

export default async function SyllabusTopicDetailPage({
  params,
}: {
  params: Promise<{ "exam-slug": string; "subject-slug": string; "topic-slug": string }>;
}) {
  const { "exam-slug": examSlug, "subject-slug": subjectSlug, "topic-slug": topicSlug } = await params;
  const data = await getSyllabusTopicDetail(examSlug, subjectSlug, topicSlug);
  if (!data) notFound();

  const { exam, subject, topic, subtopics, linkedMaterials, siblingTopics } = data;

  const sections = [
    { title: "Topic Introduction", html: topic.introduction_html },
    { title: "What to Learn", html: topic.what_to_learn_html },
    { title: "Detailed Concepts", html: topic.detailed_concepts_html },
    { title: "Important Formulas & Key Facts", html: topic.important_formulas_facts_html },
    { title: "Common Question Types", html: topic.common_question_types_html },
  ].filter((s) => s.html && String(s.html).trim().length > 0);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <Breadcrumb
          items={[
            { name: "Home", path: "/" },
            { name: "Exams", path: "/exams" },
            { name: String(exam.title), path: `/exams/${exam.slug}` },
            { name: "Syllabus", path: `/exams/${exam.slug}/syllabus` },
            { name: String(subject.title), path: `/exams/${exam.slug}/syllabus/${subject.slug}` },
            { name: String(topic.title), path: `/exams/${exam.slug}/syllabus/${subject.slug}/${topic.slug}` },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <article className="lg:col-span-2 space-y-6">
            <header className="bento-card p-6 sm:p-8 space-y-3">
              <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
                Syllabus Topic
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900">{String(topic.title)}</h1>
              <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                {topic.official_syllabus_reference && <span>Official Ref: {String(topic.official_syllabus_reference)}</span>}
                {topic.difficulty_level && <span className="capitalize">Difficulty: {String(topic.difficulty_level)}</span>}
                {topic.historical_frequency_note && <span>Frequency: {String(topic.historical_frequency_note)}</span>}
              </div>
            </header>

            {subtopics.length > 0 && (
              <section className="bento-card p-6 space-y-3">
                <h2 className="text-lg font-bold text-slate-900">Important Subtopics</h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
                  {subtopics.map((st: { id: string; title: string; summary?: string | null }) => (
                    <li key={st.id} className="rounded-xl bg-[#f8fafc] px-4 py-2.5 border border-slate-200/70">
                      <span className="font-semibold text-slate-900">{st.title}</span>
                      {st.summary && <span className="block text-xs text-slate-500 mt-0.5">{st.summary}</span>}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {sections.map((sec) => (
              <section key={sec.title} className="bento-card p-6 sm:p-8">
                <h2 className="text-xl font-bold text-slate-900 mb-3">{sec.title}</h2>
                <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(String(sec.html)) }} />
              </section>
            ))}
          </article>

          <aside className="space-y-6">
            {linkedMaterials.length > 0 && (
              <div className="bento-card p-6 space-y-2.5">
                <h2 className="text-base font-bold text-slate-900">Related Study Materials</h2>
                <ul className="space-y-2 text-sm">
                  {linkedMaterials.map((m: { id: string; slug: string; title: string; resource_category: string }) => (
                    <li key={m.id}>
                      <Link href={`/study-materials/${m.slug}`} className="text-[#059669] hover:underline font-medium">
                        {m.title} ({m.resource_category})
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {siblingTopics.length > 0 && (
              <div className="bento-card p-6 space-y-2.5">
                <h2 className="text-base font-bold text-slate-900">More Topics in {String(subject.title)}</h2>
                <ul className="space-y-1.5 text-sm">
                  {siblingTopics.map((t: { id: string; slug: string; title: string }) => (
                    <li key={t.id}>
                      <Link href={`/exams/${exam.slug}/syllabus/${subject.slug}/${t.slug}`} className="text-slate-600 hover:text-[#059669]">
                        • {t.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <LeadCaptureForm compact defaultExam={String(exam.title)} heading="Need Topic-wise Guidance?" />
          </aside>
        </div>
      </div>
    </div>
  );
}

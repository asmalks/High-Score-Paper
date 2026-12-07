import Link from "next/link";
import { notFound } from "next/navigation";
import { getSyllabusSubjectDetail } from "@/lib/data/public-queries";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ "exam-slug": string; "subject-slug": string }>;
}) {
  const { "exam-slug": examSlug, "subject-slug": subjectSlug } = await params;
  const data = await getSyllabusSubjectDetail(examSlug, subjectSlug);
  if (!data) return {};
  return buildPageMetadata({
    title: `${String(data.subject.title)} — ${String(data.exam.title)} Syllabus`,
    description: `Subject-wise syllabus topics and study resources for ${String(data.exam.title)}.`,
    path: `/exams/${examSlug}/syllabus/${subjectSlug}`,
  });
}

export default async function SyllabusSubjectPage({
  params,
}: {
  params: Promise<{ "exam-slug": string; "subject-slug": string }>;
}) {
  const { "exam-slug": examSlug, "subject-slug": subjectSlug } = await params;
  const data = await getSyllabusSubjectDetail(examSlug, subjectSlug);
  if (!data) notFound();

  const { exam, subject, units, topics } = data;

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <Breadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
          { name: String(exam.title), path: `/exams/${exam.slug}` },
          { name: "Syllabus", path: `/exams/${exam.slug}/syllabus` },
          { name: String(subject.title), path: `/exams/${exam.slug}/syllabus/${subject.slug}` },
        ]}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <header className="bento-card p-6 sm:p-8 space-y-2">
          <span className="inline-block rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Syllabus Subject
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900">{String(subject.title)}</h1>
          {subject.description && <p className="text-sm sm:text-base text-slate-500">{String(subject.description)}</p>}
          {subject.official_reference && (
            <div className="text-xs text-slate-500">Official Reference: {String(subject.official_reference)}</div>
          )}
        </header>

        {units.length > 0 && (
          <div className="space-y-4">
            {units.map((unit: { id: string; title: string; description?: string | null }) => {
              const unitTopics = topics.filter((t: { unit_id?: string | null }) => t.unit_id === unit.id);
              return (
                <section key={unit.id} className="bento-card p-6 space-y-3">
                  <h2 className="text-lg font-bold text-slate-900">{unit.title}</h2>
                  {unit.description && <p className="text-xs text-slate-500">{unit.description}</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {unitTopics.map((topic: { id: string; slug: string; title: string }) => (
                      <Link
                        key={topic.id}
                        href={`/exams/${exam.slug}/syllabus/${subject.slug}/${topic.slug}`}
                        className="rounded-xl border border-slate-200 bg-[#f8fafc] hover:bg-white px-4 py-2.5 text-sm font-medium text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
                      >
                        {topic.title} →
                      </Link>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {topics.filter((t: { unit_id?: string | null }) => !t.unit_id).length > 0 && (
          <section className="bento-card p-6 space-y-3">
            <h2 className="text-lg font-bold text-slate-900">Syllabus Topics</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {topics
                .filter((t: { unit_id?: string | null }) => !t.unit_id)
                .map((topic: { id: string; slug: string; title: string; official_syllabus_reference?: string | null }) => (
                  <Link
                    key={topic.id}
                    href={`/exams/${exam.slug}/syllabus/${subject.slug}/${topic.slug}`}
                    className="rounded-xl border border-slate-200 p-4 hover:border-emerald-300 hover:text-[#059669] transition"
                  >
                    <div className="font-semibold text-slate-900 text-sm">{topic.title}</div>
                    {topic.official_syllabus_reference && (
                      <div className="text-xs text-slate-500 mt-1">{topic.official_syllabus_reference}</div>
                    )}
                  </Link>
                ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

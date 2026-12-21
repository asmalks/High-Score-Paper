import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { GkNoteList } from "@/components/public/GkNoteList";
import { getGkForExam } from "@/lib/data/gk";
import { buildPageMetadata } from "@/lib/seo/metadata";

export const revalidate = 300;

type Params = Promise<{ "exam-slug": string }>;

export async function generateMetadata({ params }: { params: Params }) {
  const { "exam-slug": slug } = await params;
  const data = await getGkForExam(slug);
  if (!data) return {};
  const name = data.exam.shortName ?? data.exam.title;
  const total = data.tagged.length + data.placeNotes.length + data.india.length;
  return buildPageMetadata({
    title: `GK for ${name}: ${data.exam.place ? `${data.exam.place.name} GK and ` : ""}Static GK Notes`,
    description: `The general knowledge to revise for ${data.exam.title}${
      data.exam.place ? `: ${data.exam.place.name} GK and India GK` : ""
    }, in short notes with a quick check after each.`,
    path: `/gk/exam/${data.exam.slug}`,
    noIndex: total === 0,
  });
}

export default async function ExamGkPage({ params }: { params: Params }) {
  const { "exam-slug": slug } = await params;
  const data = await getGkForExam(slug);
  if (!data) notFound();
  const { exam, tagged, placeNotes, india } = data;
  const name = exam.shortName ?? exam.title;
  const groups = [
    { id: "picked", title: `Picked for ${name}`, notes: tagged },
    ...(exam.place ? [{ id: "place", title: `${exam.place.name} GK`, notes: placeNotes, link: `/gk/${exam.place.slug}` }] : []),
    { id: "india", title: "India GK", notes: india, link: "/gk/india" },
  ].filter((g) => g.notes.length > 0);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={`GK for ${name}`}
        description={`What to revise for ${exam.title}: notes picked for this exam${exam.place ? `, ${exam.place.name} GK` : ""} and India GK.`}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "GK library", path: "/gk" },
          { name: `GK for ${name}`, path: `/gk/exam/${exam.slug}` },
        ]}
      >
        <Link
          href={`/exams/${exam.slug}`}
          className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
        >
          {name} exam roadmap
        </Link>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {groups.length === 0 ? (
          <div className="bento-card p-8 text-center text-sm text-slate-600">
            GK notes for {name} are on the way. Meanwhile, browse the{" "}
            <Link href="/gk" className="font-semibold text-[#059669] hover:underline">
              GK library
            </Link>
            .
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.id} aria-labelledby={`${g.id}-heading`} className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-2">
                <h2 id={`${g.id}-heading`} className="text-xl font-extrabold text-slate-900 tracking-tight">
                  {g.title}
                </h2>
                {"link" in g && g.link && (
                  <Link href={g.link} className="text-xs font-semibold text-[#059669] hover:underline">
                    Open {g.title} →
                  </Link>
                )}
              </div>
              <GkNoteList notes={g.notes} idPrefix={g.id} />
            </section>
          ))
        )}
      </div>
    </div>
  );
}

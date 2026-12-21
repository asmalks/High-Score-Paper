import Link from "next/link";
import { getExamBySlug, getPublishedExams } from "@/lib/data/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { ExamComparePicker } from "@/components/public/ExamComparePicker";
import { readCompareSlugs } from "@/lib/exams/compare";
import { EXAM_CATEGORY_GUIDES, GUIDES_CHECKED_ON } from "@/lib/content/exam-category-guides";

export const revalidate = 300;

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const selected = readCompareSlugs((await searchParams).exams);
  return buildPageMetadata({
    title: "Compare government exams: UPSC vs SSC vs PSC vs Banking vs Railways",
    description:
      "Side-by-side comparison of government exam categories and individual exams: qualification, age limit, selection stages, how often they are held and the posts they lead to.",
    path: "/exams/compare",
    // Individual exam combinations are thin duplicates of the profiles; keep only the main page indexed.
    noIndex: selected.length > 0,
  });
}

type ExamDetail = NonNullable<Awaited<ReturnType<typeof getExamBySlug>>>;

export default async function ComparePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const selected = readCompareSlugs((await searchParams).exams);
  const [allExams, details] = await Promise.all([
    getPublishedExams({}),
    Promise.all(selected.map((s) => getExamBySlug(s))),
  ]);
  const compared = details.filter((d): d is ExamDetail => Boolean(d));
  const options = (allExams as Array<{ slug: string; title: string; exam_categories?: { name?: string | null } | null }>).map(
    (e) => ({ slug: e.slug, title: e.title, category: e.exam_categories?.name ?? null })
  );

  const examRows: Array<{ label: string; value: (d: ExamDetail) => React.ReactNode }> = [
    { label: "Category", value: (d) => d.exam.exam_categories?.name },
    { label: "Conducted by", value: (d) => d.exam.organisations?.short_name || d.exam.organisations?.name },
    { label: "Qualification", value: (d) => d.exam.qualification_summary },
    { label: "Age limit", value: (d) => d.exam.age_criteria_summary },
    { label: "Attempts", value: (d) => d.exam.attempts_summary },
    {
      label: "Selection stages",
      value: (d) =>
        d.stages.length > 0
          ? [...(d.stages as Array<{ id: string; name: string; stage_order: number }>)]
              .sort((a, b) => a.stage_order - b.stage_order)
              .map((s) => s.name)
              .join(" → ")
          : null,
    },
    { label: "Interview", value: (d) => (d.exam.has_interview ? "Yes" : d.stages.length > 0 ? "No" : null) },
    { label: "How often", value: (d) => d.exam.frequency_summary },
    { label: "Posts", value: (d) => d.exam.posts_summary },
    { label: "Salary", value: (d) => d.exam.salary_summary },
    {
      label: "Resources",
      value: (d) => (
        <span className="flex flex-col gap-1">
          <Link href={`/exams/${d.exam.slug}`} className="font-semibold text-[#059669] hover:underline">
            Full roadmap
          </Link>
          {d.syllabuses.length > 0 && (
            <Link href={`/exams/${d.exam.slug}/syllabus`} className="text-[#059669] hover:underline">
              Syllabus
            </Link>
          )}
          {d.pyqs.length > 0 && (
            <Link href={`/previous-papers/${d.exam.slug}`} className="text-[#059669] hover:underline">
              Previous papers ({d.pyqs.length})
            </Link>
          )}
        </span>
      ),
    },
  ];

  const categoryRows: Array<[string, (g: (typeof EXAM_CATEGORY_GUIDES)[number]) => string]> = [
    ["Who it suits", (g) => g.whoItSuits],
    ["Qualification", (g) => g.qualification],
    ["Age limit", (g) => g.age],
    ["Selection", (g) => g.stages],
    ["How often", (g) => g.howOften],
    ["Posts", (g) => g.posts],
  ];

  const th = "sticky left-0 z-10 bg-white text-left align-top text-xs font-semibold uppercase tracking-wider text-slate-500 px-4 py-3 min-w-[8.5rem] border-r border-slate-100";
  const td = "align-top text-sm text-slate-800 px-4 py-3 min-w-[13rem]";

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="Compare government exams"
        description="Qualification, age limit, selection stages and posts, side by side. Pick exams to compare, or scan all categories below."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
          { name: "Compare", path: "/exams/compare" },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-10">
        <ExamComparePicker options={options} selected={selected} />

        {compared.length >= 2 && (
          <section aria-labelledby="exam-compare-heading" className="space-y-3">
            <h2 id="exam-compare-heading" className="text-xl font-bold text-slate-900">
              {compared.map((d) => d.exam.short_name || d.exam.title).join(" vs ")}
            </h2>
            <div className="bento-card overflow-x-auto p-0">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th scope="col" className={th}>
                      <span className="sr-only">Detail</span>
                    </th>
                    {compared.map((d) => (
                      <th key={d.exam.id} scope="col" className={`${td} text-left font-bold text-slate-900`}>
                        <Link href={`/exams/${d.exam.slug}`} className="hover:text-[#059669]">
                          {d.exam.title}
                        </Link>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {examRows.map((row) => (
                    <tr key={row.label}>
                      <th scope="row" className={th}>
                        {row.label}
                      </th>
                      {compared.map((d) => (
                        <td key={d.exam.id} className={td}>
                          {row.value(d) || <span className="text-slate-400">Not yet added</span>}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-500">
              From each exam&apos;s latest official notification. Always check the current notification before applying.
            </p>
          </section>
        )}

        <section aria-labelledby="category-compare-heading" className="space-y-3">
          <div>
            <h2 id="category-compare-heading" className="text-xl font-bold text-slate-900">
              All exam categories compared
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              New to government exams? Start here. Scroll sideways on mobile to see every category.
            </p>
          </div>
          <div className="bento-card overflow-x-auto p-0">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-slate-100">
                  <th scope="col" className={th}>
                    <span className="sr-only">Detail</span>
                  </th>
                  {EXAM_CATEGORY_GUIDES.map((g) => (
                    <th key={g.slug} scope="col" className={`${td} text-left font-bold text-slate-900`}>
                      <Link href={`/exams/category/${g.slug}`} className="hover:text-[#059669]">
                        {g.name}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {categoryRows.map(([label, get]) => (
                  <tr key={label}>
                    <th scope="row" className={th}>
                      {label}
                    </th>
                    {EXAM_CATEGORY_GUIDES.map((g) => (
                      <td key={g.slug} className={td}>
                        {get(g)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            Typical figures, checked {GUIDES_CHECKED_ON}. Each exam&apos;s own notification decides the exact rules.
          </p>
        </section>
      </div>
    </div>
  );
}

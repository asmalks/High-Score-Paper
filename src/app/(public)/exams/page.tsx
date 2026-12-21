import Link from "next/link";
import { getPublishedExams } from "@/lib/data/public-queries";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import {
  ExamProfileCard,
  type ExamCardData,
} from "@/components/public/ExamProfileCard";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { EXAM_CATEGORY_GUIDES } from "@/lib/content/exam-category-guides";
import { ContinueTracking } from "@/components/public/ContinueTracking";
import { ArrowRight, CalendarDays, Columns3, Search } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Government Exams in India: UPSC, SSC, PSC, Banking, Railways",
  description:
    "Every major government exam explained: who can apply, age limits, exam stages, syllabus and previous papers. Start with a category or compare exams side by side.",
  path: "/exams",
});

export default async function ExamsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const categorySlug =
    typeof sp.category === "string" ? sp.category : undefined;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 80) : undefined;

  const supabase = createSupabasePublicClient();
  const [{ data: categories }, allExams] = await Promise.all([
    supabase
      ? supabase
          .from("exam_categories")
          .select("id, name, slug")
          .eq("is_active", true)
          .order("sort_order")
      : Promise.resolve({
          data: getPreviewDb().exam_categories as Array<{
            id: string;
            name: string;
            slug: string;
          }>,
        }),
    getPublishedExams({}),
  ]);

  const exams = (allExams as unknown as ExamCardData[]).filter((ex) => {
    if (categorySlug && ex.exam_categories?.slug !== categorySlug) return false;
    if (
      q &&
      !`${ex.title} ${ex.short_name ?? ""}`
        .toLowerCase()
        .includes(q.toLowerCase())
    )
      return false;
    return true;
  });

  const countByCategory = new Map<string, number>();
  for (const ex of allExams as unknown as ExamCardData[]) {
    const slug = ex.exam_categories?.slug;
    if (slug) countByCategory.set(slug, (countByCategory.get(slug) ?? 0) + 1);
  }

  // Filter chips: categories that have at least one exam profile.
  const chipCategories = (categories ?? []).filter((c) =>
    countByCategory.has(c.slug),
  );

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title="Government exams, explained"
        description="Who can apply, age limits, exam stages, syllabus and previous papers for each exam. New to government exams? Start with a category below."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
        ]}
      >
        <form action="/exams" className="relative max-w-md" role="search">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <label htmlFor="exam-search" className="sr-only">
            Search exams
          </label>
          <input
            id="exam-search"
            name="q"
            defaultValue={q}
            placeholder="Search an exam, e.g. LDC, CGL, IBPS PO"
            className="w-full rounded-full border border-slate-200 bg-white pl-11 pr-28 py-3 text-sm focus:border-[#10b981] focus:outline-none focus:ring-2 focus:ring-[#10b981]/20"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
          >
            Search
          </button>
        </form>
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 space-y-14">
        {!q && !categorySlug && <ContinueTracking />}

        {!q && !categorySlug && (
          <section aria-labelledby="categories-heading" className="space-y-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2
                  id="categories-heading"
                  className="text-2xl font-bold text-slate-900"
                >
                  Exam categories
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Each guide covers who the category suits, what qualification
                  you need and how selection works.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/exams/compare"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
                >
                  <Columns3 className="h-4 w-4" aria-hidden="true" /> Compare
                  categories
                </Link>
                <Link
                  href="/exam-calendar"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
                >
                  <CalendarDays className="h-4 w-4" aria-hidden="true" /> Exam
                  calendar
                </Link>
              </div>
            </div>

            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {EXAM_CATEGORY_GUIDES.map((g) => {
                const count = countByCategory.get(g.slug) ?? 0;
                return (
                  <li key={g.slug}>
                    <Link
                      href={`/exams/category/${g.slug}`}
                      className="bento-card group h-full p-5 flex flex-col gap-3 hover:border-emerald-200 transition"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-bold text-slate-900 group-hover:text-[#059669] transition">
                          {g.name}
                        </h3>
                        {count > 0 && (
                          <span className="shrink-0 rounded-full bg-[#ecfdf5] text-[#047857] px-2 py-0.5 text-[11px] font-semibold tabular-nums">
                            {count} {count === 1 ? "exam" : "exams"}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {g.tagline}
                      </p>
                      <p className="mt-auto text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">
                          Qualification:
                        </span>{" "}
                        {g.qualification}
                      </p>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <section aria-labelledby="profiles-heading" className="space-y-5">
          <div className="space-y-3">
            <h2
              id="profiles-heading"
              className="text-2xl font-bold text-slate-900"
            >
              {q ? `Exams matching “${q}”` : "All exam profiles"}
            </h2>
            {chipCategories.length > 0 && (
              <nav
                aria-label="Filter by category"
                className="-mx-4 px-4 sm:mx-0 sm:px-0 overflow-x-auto [scrollbar-width:none]"
              >
                <ul className="flex gap-2 w-max">
                  {[{ slug: "", name: "All" }, ...chipCategories].map((cat) => {
                    const active = (categorySlug ?? "") === cat.slug;
                    return (
                      <li key={cat.slug || "all"}>
                        <Link
                          href={
                            cat.slug ? `/exams?category=${cat.slug}` : "/exams"
                          }
                          scroll={false}
                          aria-current={active ? "page" : undefined}
                          className={`inline-flex rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                            active
                              ? "bg-[#111315] text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:border-emerald-300 hover:text-[#059669]"
                          }`}
                        >
                          {cat.name}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            )}
          </div>

          {exams.length === 0 ? (
            <div className="bento-card p-10 text-center space-y-3">
              <p className="text-base font-bold text-slate-800">
                No exam profiles match yet.
              </p>
              <p className="text-sm text-slate-500">
                We add new exam profiles every week. Try another name, or browse
                the categories.
              </p>
              <Link
                href="/exams"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline"
              >
                All exams <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {exams.map((ex) => (
                <li key={ex.id}>
                  <ExamProfileCard exam={ex} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

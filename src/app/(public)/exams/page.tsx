import Link from "next/link";
import { getPublishedExams } from "@/lib/data/public-queries";
import { createSupabasePublicClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { GraduationCap, ArrowUpRight } from "lucide-react";

export const revalidate = 300;

export const metadata = buildPageMetadata({
  title: "Government Examinations Directory",
  description: "Explore permanent profiles for UPSC, SSC, State PSC, Banking, Railway, Defence, and Teaching examinations across India.",
  path: "/exams",
});

export default async function ExamsDirectoryPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const categorySlug = typeof sp.category === "string" ? sp.category : undefined;
  const level = typeof sp.level === "string" ? sp.level : undefined;
  const q = typeof sp.q === "string" ? sp.q : undefined;

  const supabase = createSupabasePublicClient();
  const [{ data: categories }, exams] = await Promise.all([
    supabase
      ? supabase.from("exam_categories").select("id, name, slug").eq("is_active", true).order("sort_order")
      : Promise.resolve({ data: getPreviewDb().exam_categories as Array<{ id: string; name: string; slug: string }> }),
    getPublishedExams({ categorySlug, level, q }),
  ]);

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        eyebrow="Exam Profiles"
        title="Permanent Examination Directory"
        description="Understand examination patterns, eligibility criteria, subject-wise syllabuses, previous-year papers, and connected recruitment cycles."
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
        ]}
      >
        {(categories ?? []).length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            <Link
              href="/exams"
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                !categorySlug
                  ? "bg-[#111315] text-white"
                  : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-[#059669]"
              }`}
            >
              All Categories
            </Link>
            {(categories ?? []).map((cat) => (
              <Link
                key={cat.id}
                href={`/exams?category=${cat.slug}`}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  categorySlug === cat.slug
                    ? "bg-[#111315] text-white"
                    : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-[#059669]"
                }`}
              >
                {cat.name}
              </Link>
            ))}
          </div>
        )}
      </PageHeroHeader>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {exams.length === 0 ? (
          <div className="bento-card p-10 text-center text-sm text-slate-500">
            No published examinations match this filter yet. Add permanent examination profiles in the Admin CMS.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {exams.map((ex: {
              id: string;
              title: string;
              slug: string;
              short_name?: string | null;
              jurisdiction_level: string;
              qualification_summary?: string | null;
              age_criteria_summary?: string | null;
              exam_categories?: { name?: string | null } | null;
              organisations?: { name?: string | null; short_name?: string | null } | null;
            }) => (
              <article key={ex.id} className="bento-card p-6 flex flex-col justify-between space-y-5 group hover:border-emerald-200">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="rounded-full bg-[#ecfdf5] text-[#059669] px-2.5 py-0.5 text-[11px] font-bold uppercase">
                      {ex.exam_categories?.name || `${ex.jurisdiction_level} Exam`}
                    </span>
                    <GraduationCap className="h-4 w-4 text-slate-400" />
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 leading-snug">
                    <Link href={`/exams/${ex.slug}`} className="hover:text-[#059669] transition">
                      {ex.title}
                    </Link>
                  </h2>
                  {ex.organisations?.name && (
                    <p className="text-xs text-slate-500">
                      Conducted by {ex.organisations.short_name || ex.organisations.name}
                    </p>
                  )}
                  {ex.qualification_summary && (
                    <div className="rounded-xl bg-[#f8fafc] p-3 text-xs text-slate-600 line-clamp-2">
                      <span className="text-slate-400 block text-[11px]">Eligibility</span>
                      <span className="font-semibold text-slate-800">{ex.qualification_summary}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
                  <Link href={`/exams/${ex.slug}/syllabus`} className="text-slate-600 hover:text-[#059669] transition">
                    Syllabus Tree →
                  </Link>
                  <Link
                    href={`/exams/${ex.slug}`}
                    aria-label={`View ${ex.title}`}
                    className="h-8 w-8 rounded-full bg-[#dcfce7] text-[#15803d] group-hover:bg-[#10b981] group-hover:text-white flex items-center justify-center transition"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

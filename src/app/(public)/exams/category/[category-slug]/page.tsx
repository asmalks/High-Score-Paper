import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Columns3, ExternalLink } from "lucide-react";
import { getPublishedExams } from "@/lib/data/public-queries";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { PageHeroHeader } from "@/components/public/PageHeroHeader";
import { ExamProfileCard, type ExamCardData } from "@/components/public/ExamProfileCard";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { EXAM_CATEGORY_GUIDES, GUIDES_CHECKED_ON, getCategoryGuide } from "@/lib/content/exam-category-guides";

export const revalidate = 300;

export function generateStaticParams() {
  return EXAM_CATEGORY_GUIDES.map((g) => ({ "category-slug": g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ "category-slug": string }> }) {
  const { "category-slug": slug } = await params;
  const guide = getCategoryGuide(slug);
  if (!guide) return {};
  return buildPageMetadata({
    title: `${guide.name} exams: eligibility, age limit, selection process and list of exams`,
    description: `${guide.tagline} Qualification: ${guide.qualification}. Selection: ${guide.stages}.`,
    path: `/exams/category/${guide.slug}`,
  });
}

export default async function ExamCategoryPage({ params }: { params: Promise<{ "category-slug": string }> }) {
  const { "category-slug": slug } = await params;
  const guide = getCategoryGuide(slug);
  if (!guide) notFound();

  const exams = ((await getPublishedExams({})) as unknown as ExamCardData[]).filter(
    (ex) => ex.exam_categories?.slug === slug
  );

  const facts: Array<[string, string]> = [
    ["Who it suits", guide.whoItSuits],
    ["Qualification", guide.qualification],
    ["Age limit", guide.age],
    ["Selection", guide.stages],
    ["How often", guide.howOften],
    ["Posts", guide.posts],
  ];

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <PageHeroHeader
        title={`${guide.name} exams`}
        description={guide.tagline}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
          { name: guide.name, path: `/exams/category/${guide.slug}` },
        ]}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-8">
          <div className="space-y-6 min-w-0">
            <section aria-labelledby="facts-heading" className="bento-card p-6 sm:p-7 space-y-5">
              <h2 id="facts-heading" className="text-xl font-bold text-slate-900">
                {guide.name} at a glance
              </h2>
              <dl className="divide-y divide-slate-100">
                {facts.map(([label, value]) => (
                  <div key={label} className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-1 sm:gap-4 py-3 first:pt-0 last:pb-0">
                    <dt className="text-sm font-semibold text-slate-500">{label}</dt>
                    <dd className="text-sm text-slate-900">{value}</dd>
                  </div>
                ))}
              </dl>
              <p className="text-xs text-slate-500">
                Typical figures, checked {GUIDES_CHECKED_ON}. Each exam&apos;s own notification decides the exact rules.
              </p>
            </section>

            <section aria-labelledby="explainer-heading" className="bento-card p-6 sm:p-7 space-y-4">
              <h2 id="explainer-heading" className="text-xl font-bold text-slate-900">
                How {guide.name} recruitment works
              </h2>
              {guide.explainer.map((p) => (
                <p key={p.slice(0, 40)} className="text-[15px] leading-relaxed text-slate-700">
                  {p}
                </p>
              ))}
              <div className="flex flex-wrap gap-2 pt-1">
                {guide.officialSites.map((s) => (
                  <a
                    key={s.url}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
                  >
                    {s.label} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </section>

            <section aria-labelledby="exams-heading" className="space-y-4">
              <h2 id="exams-heading" className="text-xl font-bold text-slate-900">
                {guide.name} exam profiles
              </h2>
              {exams.length > 0 ? (
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {exams.map((ex) => (
                    <li key={ex.id}>
                      <ExamProfileCard exam={ex} />
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="bento-card p-6 text-sm text-slate-600">
                  Full profiles for this category are being added. Exams in this category include:{" "}
                  <strong className="text-slate-800">{guide.examples.join(", ")}</strong>.
                </div>
              )}
            </section>

            <LeadCaptureForm
              compact
              heading={`Not sure which ${guide.name} exam to start with?`}
              subheading="Tell us your qualification and age. A mentor will suggest the exams you can apply for and where to begin."
              defaultExam={guide.name}
            />
          </div>

          <aside className="space-y-4">
            <div className="bento-card p-5 space-y-3">
              <p className="text-sm font-bold text-slate-900">Compare with other categories</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                See qualification, age and selection for every category side by side.
              </p>
              <Link
                href="/exams/compare"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
              >
                <Columns3 className="h-3.5 w-3.5" aria-hidden="true" /> Compare categories
              </Link>
            </div>
            <nav aria-label="Other categories" className="bento-card p-5">
              <p className="text-sm font-bold text-slate-900 mb-2">Other categories</p>
              <ul className="space-y-1">
                {EXAM_CATEGORY_GUIDES.filter((g) => g.slug !== guide.slug).map((g) => (
                  <li key={g.slug}>
                    <Link
                      href={`/exams/category/${g.slug}`}
                      className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-[#f8fafc] hover:text-[#059669] transition"
                    >
                      {g.name} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </aside>
        </div>
      </div>
    </div>
  );
}

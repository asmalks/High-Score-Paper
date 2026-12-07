import Link from "next/link";
import { notFound } from "next/navigation";
import { getExamBySlug, getSiteSettings } from "@/lib/data/public-queries";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { StatusBadge } from "@/components/public/StatusBadge";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { PromoBanner } from "@/components/public/PromoBanner";
import { BookOpen, FileText, ExternalLink, Bell } from "lucide-react";

export const revalidate = 300;

export async function generateMetadata({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const [data, settings] = await Promise.all([getExamBySlug(slug), getSiteSettings()]);
  if (!data) return {};
  const ex = data.exam;
  return buildPageMetadata({
    title: `${ex.title} — Eligibility, Pattern, Syllabus & Notifications`,
    description: ex.qualification_summary || `Complete permanent profile for ${ex.title}: eligibility, stages, exam pattern, syllabus, and previous papers.`,
    path: `/exams/${ex.slug}`,
    seoTitle: ex.seo_title,
    metaDescription: ex.meta_description,
    canonicalUrl: ex.canonical_url,
    robotsDirective: ex.robots_directive,
    siteName: settings.site_name,
  });
}

export default async function ExamDetailPage({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const data = await getExamBySlug(slug);
  if (!data) notFound();

  const { exam: ex, stages, eligibility, patterns, syllabuses, pyqs, materials, linkedNotifications, faqs } = data;
  const currentSyllabus = syllabuses[0];

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <Breadcrumb
        items={[
          { name: "Home", path: "/" },
          { name: "Exams", path: "/exams" },
          { name: ex.title, path: `/exams/${ex.slug}` },
        ]}
      />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <header className="bento-card p-6 sm:p-8 space-y-4">
              <span className="inline-block rounded-full bg-[#ecfdf5] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#059669]">
                {ex.exam_categories?.name || "Competitive Examination"}
              </span>
              <h1 className="text-3xl font-extrabold text-slate-900">{ex.title}</h1>
              <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                {ex.organisations?.name && <span>Authority: <strong className="text-slate-900">{ex.organisations.name}</strong></span>}
                {ex.qualification_summary && <span>Eligibility: <strong className="text-slate-900">{ex.qualification_summary}</strong></span>}
                {ex.age_criteria_summary && <span>Age: <strong className="text-slate-900">{ex.age_criteria_summary}</strong></span>}
              </div>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href={`/exams/${ex.slug}/syllabus`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-xs sm:text-sm font-semibold transition"
                >
                  <BookOpen className="h-4 w-4" /> Complete Syllabus
                </Link>
                <Link
                  href={`/previous-papers/${ex.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white text-slate-800 px-5 py-2.5 text-xs sm:text-sm font-semibold hover:border-emerald-300 transition"
                >
                  <FileText className="h-4 w-4" /> Previous Papers
                </Link>
                {isSafeExternalUrl(ex.official_website) && (
                  <a
                    href={ex.official_website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white text-slate-700 px-5 py-2.5 text-xs sm:text-sm font-medium hover:border-emerald-300 transition"
                  >
                    Official Website <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </header>

          {ex.introduction_html && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-3">Introduction &amp; Overview</h2>
              <div className="prose-editorial text-sm sm:text-base" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ex.introduction_html) }} />
              {ex.overview_html && (
                <div className="prose-editorial text-sm sm:text-base mt-4" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ex.overview_html) }} />
              )}
            </section>
          )}

          {stages.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-xl font-bold text-slate-900">Examination Stages</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stages.map((st: { id: string; stage_order: number; name: string; description?: string | null }) => (
                  <div key={st.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs font-semibold text-[#1e3a8a]">Stage {st.stage_order}</div>
                    <div className="font-bold text-slate-900">{st.name}</div>
                    {st.description && <p className="text-xs text-slate-600 mt-1">{st.description}</p>}
                  </div>
                ))}
              </div>
            </section>
          )}

          {patterns.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">Exam Pattern</h2>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50/70 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Paper / Tier</th>
                    <th className="px-5 py-3">Subjects</th>
                    <th className="px-5 py-3">Questions</th>
                    <th className="px-5 py-3">Marks</th>
                    <th className="px-5 py-3">Duration</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {patterns.map((p: { id: string; paper_name: string; subjects_summary?: string | null; total_questions?: number | null; total_marks?: number | null; duration_minutes?: number | null }) => (
                    <tr key={p.id}>
                      <td className="px-5 py-3 font-semibold text-slate-900">{p.paper_name}</td>
                      <td className="px-5 py-3 text-slate-700">{p.subjects_summary || "—"}</td>
                      <td className="px-5 py-3">{p.total_questions ?? "—"}</td>
                      <td className="px-5 py-3">{p.total_marks ?? "—"}</td>
                      <td className="px-5 py-3">{p.duration_minutes ? `${p.duration_minutes} min` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {eligibility.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-xl font-bold text-slate-900">Eligibility Criteria</h2>
              {eligibility.map((el: { id: string; criterion_title: string; simplified_explanation: string }) => (
                <div key={el.id} className="rounded-xl bg-slate-50 p-4 border border-slate-200">
                  <div className="font-semibold text-slate-900 text-sm">{el.criterion_title}</div>
                  <p className="text-xs text-slate-600 mt-1">{el.simplified_explanation}</p>
                </div>
              ))}
            </section>
          )}

          {currentSyllabus?.syllabus_subjects && currentSyllabus.syllabus_subjects.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-slate-900">Syllabus Subjects</h2>
                <Link href={`/exams/${ex.slug}/syllabus`} className="text-xs font-semibold text-[#1e3a8a] hover:underline">
                  Full Syllabus →
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {currentSyllabus.syllabus_subjects.map((sub: { id: string; title: string; slug: string; description?: string | null }) => (
                  <Link
                    key={sub.id}
                    href={`/exams/${ex.slug}/syllabus/${sub.slug}`}
                    className="rounded-xl border border-slate-200 p-4 hover:border-[#1e3a8a] transition"
                  >
                    <div className="font-bold text-slate-900 text-sm">{sub.title}</div>
                    {sub.description && <p className="text-xs text-slate-600 mt-1 line-clamp-2">{sub.description}</p>}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {ex.selection_procedure_html && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-3">Selection Procedure</h2>
              <div className="prose-editorial text-sm" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ex.selection_procedure_html) }} />
            </section>
          )}

          {ex.preparation_strategy_html && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-3">Preparation Strategy &amp; Books</h2>
              <div className="prose-editorial text-sm" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ex.preparation_strategy_html) }} />
              {ex.recommended_books_html && (
                <div className="prose-editorial text-sm mt-4" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(ex.recommended_books_html) }} />
              )}
            </section>
          )}

          <PromoBanner title={`Preparing for ${ex.short_name || ex.title}?`} />
          <FaqAccordion faqs={faqs} />
        </div>

        {/* Sidebar */}
        <aside className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Bell className="h-4 w-4 text-[#1e3a8a]" /> Recruitment Cycles
            </h2>
            {linkedNotifications.length === 0 ? (
              <p className="text-xs text-slate-500">No active recruitment notifications linked to this exam yet.</p>
            ) : (
              <div className="space-y-3">
                {linkedNotifications.map((ln: { cycle_year?: number | null; notifications?: { id: string; title: string; slug: string; lifecycle_status: string; application_closing_date?: string | null } | null }) =>
                  ln.notifications ? (
                    <Link
                      key={ln.notifications.id}
                      href={`/notifications/${ln.notifications.slug}`}
                      className="block rounded-xl border border-slate-200 p-3 hover:border-[#1e3a8a] space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-500">{ln.cycle_year || "Cycle"}</span>
                        <StatusBadge status={ln.notifications.lifecycle_status} />
                      </div>
                      <div className="text-sm font-semibold text-slate-900">{ln.notifications.title}</div>
                      {ln.notifications.application_closing_date && (
                        <div className="text-xs text-slate-500">Closing: {ln.notifications.application_closing_date}</div>
                      )}
                    </Link>
                  ) : null
                )}
              </div>
            )}
          </div>

          {pyqs.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
              <h2 className="text-base font-bold text-slate-900">Recent PYQs</h2>
              <ul className="space-y-1.5 text-xs">
                {pyqs.map((p: { id: string; title: string; exam_year: number }) => (
                  <li key={p.id}>
                    <Link href={`/previous-papers/${ex.slug}`} className="text-[#1e3a8a] hover:underline">
                      {p.title} ({p.exam_year})
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {materials.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-2">
              <h2 className="text-base font-bold text-slate-900">Study Materials</h2>
              <ul className="space-y-1.5 text-xs">
                {materials.map((m: { id: string; title: string; slug: string }) => (
                  <li key={m.id}>
                    <Link href={`/study-materials/${m.slug}`} className="text-[#1e3a8a] hover:underline">
                      {m.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <LeadCaptureForm compact defaultExam={ex.title} heading={`Get ${ex.short_name || ex.title} Guidance`} />
        </aside>
      </div>
      </div>
    </div>
  );
}

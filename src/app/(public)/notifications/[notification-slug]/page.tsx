import Link from "next/link";
import { notFound } from "next/navigation";
import { getNotificationBySlug, getActiveAdvertisement, getSiteSettings } from "@/lib/data/public-queries";
import { buildPageMetadata, buildCanonicalUrl, buildJsonLdArticle, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { StatusBadge } from "@/components/public/StatusBadge";
import { ShareControls } from "@/components/public/ShareControls";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { AdSlot } from "@/components/public/AdSlot";
import { ExternalLink, FileDown, ShieldCheck, History, GraduationCap } from "lucide-react";

export const revalidate = 120;

export async function generateMetadata({ params }: { params: Promise<{ "notification-slug": string }> }) {
  const { "notification-slug": slug } = await params;
  const [data, settings] = await Promise.all([getNotificationBySlug(slug), getSiteSettings()]);
  if (!data) return {};

  const n = data.notification;
  return buildPageMetadata({
    title: n.title,
    description: n.short_description || `${n.title} official recruitment details, eligibility, important dates, and application link.`,
    path: `/notifications/${n.slug}`,
    seoTitle: n.seo_title,
    metaDescription: n.meta_description,
    canonicalUrl: n.canonical_url,
    ogTitle: n.og_title,
    ogDescription: n.og_description,
    robotsDirective: n.robots_directive,
    siteName: settings.site_name,
  });
}

export default async function NotificationDetailPage({
  params,
}: {
  params: Promise<{ "notification-slug": string }>;
}) {
  const { "notification-slug": slug } = await params;
  const [data, sidebarAd, settings] = await Promise.all([
    getNotificationBySlug(slug),
    getActiveAdvertisement("sidebar_ad"),
    getSiteSettings(),
  ]);

  if (!data) notFound();

  const { notification: n, vacancies, dates, eligibility, fees, documents, updates, linkedExams, faqs } = data;
  const authorityName =
    n.recruitment_boards?.name ||
    n.organisations?.name ||
    n.source_organisation_name ||
    "Official Recruitment Authority";
  const locationLabel =
    n.job_location ||
    n.states?.name ||
    n.union_territories?.name ||
    (n.jurisdiction_level === "central" ? "All India (Central Govt)" : "India");

  const canonical = buildCanonicalUrl(`/notifications/${n.slug}`, n.canonical_url);

  const quickInfoRows = [
    { label: "Organisation / Authority", value: authorityName },
    { label: "Advertisement No.", value: n.advertisement_number },
    { label: "Post Name", value: n.post_name },
    { label: "Vacancies", value: n.total_vacancies ?? n.vacancy_display_text },
    { label: "Qualification", value: n.qualification_summary },
    { label: "Age Limit", value: n.age_limit_summary },
    { label: "Pay Scale / Salary", value: n.salary_pay_scale },
    { label: "Job Location", value: locationLabel },
    { label: "Application Mode", value: n.application_mode },
    { label: "Application Closing Date", value: n.application_closing_date },
  ].filter((row) => row.value !== null && row.value !== undefined && String(row.value).trim() !== "");

  const articleJsonLd = buildJsonLdArticle({
    type: "Article",
    headline: n.title,
    description: n.short_description || n.title,
    path: `/notifications/${n.slug}`,
    publishedAt: n.published_at,
    updatedAt: n.updated_at,
    siteName: settings.site_name,
  });

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

        <Breadcrumb
          items={[
            { name: "Home", path: "/" },
            { name: "Notifications", path: "/notifications" },
            { name: n.title, path: `/notifications/${n.slug}` },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <article className="lg:col-span-2 space-y-6">
            <header className="bento-card p-6 sm:p-8 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="rounded-full bg-[#ecfdf5] text-[#059669] px-3 py-1 text-xs font-bold uppercase tracking-wider">
                  {authorityName}
                </span>
                <StatusBadge status={n.lifecycle_status} />
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {n.title}
              </h1>

              {n.short_description && (
                <p className="text-base text-slate-500 leading-relaxed">{n.short_description}</p>
              )}

              <div className="flex flex-wrap gap-4 text-xs text-slate-500 pt-3 border-t border-slate-100">
                <span>Location: <strong className="text-slate-800">{locationLabel}</strong></span>
                {n.last_verified_at && (
                  <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Source Verified: {new Date(n.last_verified_at).toLocaleDateString("en-IN")}
                  </span>
                )}
                <span>Updated: {new Date(n.updated_at).toLocaleDateString("en-IN")}</span>
              </div>
            </header>

          {/* Quick Information Table */}
          {quickInfoRows.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">Quick Information</h2>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {quickInfoRows.map((row) => (
                    <tr key={row.label}>
                      <th className="w-2/5 px-6 py-3 text-left font-semibold text-slate-700 bg-slate-50/50">
                        {row.label}
                      </th>
                      <td className="px-6 py-3 text-slate-900">{String(row.value)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Full Overview */}
          {n.full_description_html && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-3">Recruitment Overview</h2>
              <div
                className="prose-editorial text-sm sm:text-base"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(n.full_description_html) }}
              />
            </section>
          )}

          {/* Important Dates */}
          {(dates.length > 0 || n.application_opening_date || n.application_closing_date || n.exam_date) && (
            <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
              <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">Important Dates</h2>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {dates.length > 0 ? (
                    dates.map((d: { id: string; event_label: string; display_text: string; exact_date?: string | null }) => (
                      <tr key={d.id}>
                        <th className="w-1/2 px-6 py-3 text-left font-medium text-slate-700">{d.event_label}</th>
                        <td className="px-6 py-3 font-semibold text-slate-900">{d.exact_date || d.display_text}</td>
                      </tr>
                    ))
                  ) : (
                    <>
                      {n.notification_release_date && (
                        <tr><th className="w-1/2 px-6 py-3 text-left font-medium text-slate-700">Notification Release</th><td className="px-6 py-3 font-semibold">{n.notification_release_date}</td></tr>
                      )}
                      {n.application_opening_date && (
                        <tr><th className="w-1/2 px-6 py-3 text-left font-medium text-slate-700">Application Opening</th><td className="px-6 py-3 font-semibold">{n.application_opening_date}</td></tr>
                      )}
                      <tr><th className="w-1/2 px-6 py-3 text-left font-medium text-slate-700">Application Closing</th><td className="px-6 py-3 font-semibold">{n.application_closing_date || "To be announced"}</td></tr>
                      {n.exam_date && (
                        <tr><th className="w-1/2 px-6 py-3 text-left font-medium text-slate-700">Examination Date</th><td className="px-6 py-3 font-semibold">{n.exam_date}</td></tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>
            </section>
          )}

          {/* Vacancy Breakdown */}
          {vacancies.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">Vacancy Breakdown</h2>
              </div>
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50/70 border-b border-slate-200 text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-6 py-3">Post Name</th>
                    <th className="px-6 py-3">Category</th>
                    <th className="px-6 py-3">Vacancies</th>
                    <th className="px-6 py-3">Pay Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {vacancies.map((v: { id: string; post_name: string; category_name: string; vacancy_count?: number | null; vacancy_note?: string | null; pay_level?: string | null }) => (
                    <tr key={v.id}>
                      <td className="px-6 py-3 font-medium text-slate-900">{v.post_name}</td>
                      <td className="px-6 py-3 text-slate-700">{v.category_name}</td>
                      <td className="px-6 py-3 font-semibold text-slate-900">{v.vacancy_count ?? v.vacancy_note ?? "Refer notice"}</td>
                      <td className="px-6 py-3 text-slate-600">{v.pay_level || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Eligibility & Age */}
          {(eligibility.length > 0 || n.qualification_summary || n.age_limit_summary) && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Eligibility &amp; Age Criteria</h2>
              {n.qualification_summary && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Educational Qualification</h3>
                  <p className="text-sm text-slate-700 mt-1">{n.qualification_summary}</p>
                </div>
              )}
              {n.age_limit_summary && (
                <div>
                  <h3 className="text-sm font-semibold text-slate-800">Age Limit &amp; Relaxation</h3>
                  <p className="text-sm text-slate-700 mt-1">{n.age_limit_summary}</p>
                  {n.age_relaxation_summary && <p className="text-xs text-slate-600 mt-1">{n.age_relaxation_summary}</p>}
                </div>
              )}
              {eligibility.map((el: { id: string; post_name?: string | null; educational_qualification: string; official_wording?: string | null; simplified_explanation?: string | null }) => (
                <div key={el.id} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-1.5 text-sm">
                  {el.post_name && <div className="font-bold text-slate-900">{el.post_name}</div>}
                  <div className="text-slate-800">{el.educational_qualification}</div>
                  {el.official_wording && (
                    <div className="text-xs text-slate-600 italic">Official wording: {el.official_wording}</div>
                  )}
                  {el.simplified_explanation && (
                    <div className="text-xs text-emerald-800">Editorial note: {el.simplified_explanation}</div>
                  )}
                </div>
              ))}
            </section>
          )}

          {/* Application Fees */}
          {fees.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white overflow-x-auto">
              <div className="bg-slate-50 px-6 py-3.5 border-b border-slate-200">
                <h2 className="text-lg font-bold text-slate-900">Application Fee</h2>
              </div>
              <table className="w-full text-sm text-left">
                <tbody className="divide-y divide-slate-100">
                  {fees.map((f: { id: string; applicant_category: string; fee_display_text: string; exemption_note?: string | null }) => (
                    <tr key={f.id}>
                      <th className="w-1/2 px-6 py-3 font-medium text-slate-700">{f.applicant_category}</th>
                      <td className="px-6 py-3 font-semibold text-slate-900">
                        {f.fee_display_text}
                        {f.exemption_note && <span className="block text-xs font-normal text-slate-500">{f.exemption_note}</span>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}

          {/* Selection Process & How to Apply */}
          {n.selection_process_html && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-3">Selection Procedure &amp; Exam Pattern</h2>
              <div
                className="prose-editorial text-sm sm:text-base"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(n.selection_process_html) }}
              />
            </section>
          )}

          {n.how_to_apply_html && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-xl font-bold text-slate-900">How to Apply</h2>
              <div
                className="prose-editorial text-sm sm:text-base"
                dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(n.how_to_apply_html) }}
              />
            </section>
          )}

          {/* Official Links & Documents (Never obstructed by ads!) */}
          <section className="rounded-3xl border border-emerald-200/80 bg-[#ecfdf5] p-6 sm:p-7 space-y-4">
            <h2 className="text-xl font-bold text-slate-900">Official Links &amp; Documents</h2>
            <p className="text-xs text-slate-600">
              External links below direct to the official government recruitment authority portal. Always verify final instructions on the official website.
            </p>
            <div className="flex flex-wrap gap-3">
              {isSafeExternalUrl(n.official_application_url) && (
                <a
                  href={n.official_application_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  Apply on Official Portal <ExternalLink className="h-4 w-4" />
                </a>
              )}
              {isSafeExternalUrl(n.official_notification_pdf_url) && (
                <a
                  href={n.official_notification_pdf_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#10b981] hover:bg-[#059669] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  Official Notification PDF <FileDown className="h-4 w-4" />
                </a>
              )}
              {isSafeExternalUrl(n.official_recruitment_url) && (
                <a
                  href={n.official_recruitment_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-emerald-300 text-slate-800 px-5 py-2.5 text-sm font-semibold transition"
                >
                  Official Authority Website <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>

            {documents.length > 0 && (
              <div className="pt-3 border-t border-emerald-200/60 space-y-2">
                <h3 className="text-sm font-semibold text-slate-800">Attached Official Documents</h3>
                <ul className="space-y-1.5 text-sm">
                  {documents.map((doc: { id: string; title: string; language_label: string; external_url?: string | null; media_assets?: { public_url?: string | null } | null }) => {
                    const docUrl = doc.media_assets?.public_url || doc.external_url;
                    if (!docUrl || !isSafeExternalUrl(docUrl)) return null;
                    return (
                      <li key={doc.id}>
                        <a
                          href={docUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[#059669] hover:underline font-medium"
                        >
                          <FileDown className="h-4 w-4" />
                          {doc.title} ({doc.language_label})
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          {/* Notification Update History */}
          {updates.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <History className="h-5 w-5 text-[#1e3a8a]" /> Notification Update &amp; Correction History
              </h2>
              <div className="divide-y divide-slate-100 text-sm">
                {updates.map((u: { id: string; update_title: string; reason: string; previous_value?: string | null; new_value?: string | null; created_at: string }) => (
                  <div key={u.id} className="py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900">{u.update_title}</span>
                      <span className="text-xs text-slate-500">{new Date(u.created_at).toLocaleDateString("en-IN")}</span>
                    </div>
                    <p className="text-slate-600 text-xs">{u.reason}</p>
                    {u.previous_value && u.new_value && (
                      <div className="text-xs text-slate-500">
                        Changed from <code>{u.previous_value}</code> → <code>{u.new_value}</code>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Share Controls */}
          <ShareControls
            title={n.title}
            url={canonical}
            organisation={authorityName}
            closingDate={n.application_closing_date}
          />

          <FaqAccordion faqs={faqs} />
        </article>

        {/* Sidebar */}
        <aside className="space-y-6">
          {linkedExams.length > 0 && (
            <div className="bento-card p-6 space-y-3">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-[#059669]" /> Related Examination
              </h2>
              {linkedExams.map((le: { exams?: { slug?: string; title?: string } | null }, idx: number) =>
                le.exams?.slug ? (
                  <div key={idx} className="space-y-2">
                    <Link href={`/exams/${le.exams.slug}`} className="block font-semibold text-sm text-[#059669] hover:underline">
                      {le.exams.title} Overview →
                    </Link>
                    <Link href={`/exams/${le.exams.slug}/syllabus`} className="block text-xs text-slate-600 hover:text-[#059669]">
                      Explore Complete Syllabus →
                    </Link>
                    <Link href={`/previous-papers/${le.exams.slug}`} className="block text-xs text-slate-600 hover:text-[#059669]">
                      Previous-Year Question Papers →
                    </Link>
                  </div>
                ) : null
              )}
            </div>
          )}

          <LeadCaptureForm
            compact
            heading={`Preparing for ${n.post_name || n.title}?`}
            subheading="Talk to our mentor for exam strategy, syllabus guidance, and batch details."
            defaultExam={n.title}
          />

          <AdSlot ad={sidebarAd} />
        </aside>
        </div>
      </div>
    </div>
  );
}

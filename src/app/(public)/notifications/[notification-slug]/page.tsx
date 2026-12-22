import { CommunityCard } from "@/components/public/CommunityCard";
import { getCommunityChannels, pickRelevantChannels } from "@/lib/data/community";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNotificationBySlug, getActiveAdvertisement, getSiteSettings } from "@/lib/data/public-queries";
import { buildPageMetadata, buildCanonicalUrl, buildJsonLdArticle, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { sameText } from "@/lib/text";
import {
  DEADLINE_TONE_CLASS,
  daysUntil,
  formatDisplayDate,
  formatUpdatedLabel,
  getDeadlineInfo,
  getFreshness,
  getLiveStatus,
  todayInIndia,
} from "@/lib/notifications/status";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { StatusBadge } from "@/components/public/StatusBadge";
import { ShareControls } from "@/components/public/ShareControls";
import { ShareButton } from "@/components/public/ShareButton";
import { ReportIssueButton } from "@/components/public/ReportIssueButton";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { AdSlot } from "@/components/public/AdSlot";
import {
  ArrowRight,
  BookOpen,
  ExternalLink,
  FileDown,
  FileText,
  GraduationCap,
  History,
  ShieldCheck,
} from "lucide-react";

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

type DateRow = {
  id: string;
  event_type?: string | null;
  event_label: string;
  display_text: string;
  exact_date?: string | null;
  date_precision?: string | null;
};
type VacancyRow = { id: string; post_name: string; category_name: string; vacancy_count?: number | null; vacancy_note?: string | null; pay_level?: string | null };
type EligibilityRow = { id: string; post_name?: string | null; educational_qualification: string; official_wording?: string | null; simplified_explanation?: string | null };
type FeeRow = { id: string; applicant_category: string; fee_display_text: string; exemption_note?: string | null };
type DocRow = { id: string; title: string; language_label: string; external_url?: string | null; media_assets?: { public_url?: string | null } | null };
type UpdateRow = { id: string; update_title: string; reason: string; previous_value?: string | null; new_value?: string | null; source_url?: string | null; created_at: string };
type LinkedExam = { cycle_year?: number | null; exams?: { slug?: string; title?: string } | null };

interface TimelineItem {
  key: string;
  label: string;
  value: string;
  isDeadline: boolean;
  state: "past" | "next" | "future" | "unknown";
}

const SECTION_CARD = "bento-card p-6 sm:p-7 scroll-mt-24";
const SECTION_TITLE = "text-xl font-bold text-slate-900 mb-4";

export default async function NotificationDetailPage({
  params,
}: {
  params: Promise<{ "notification-slug": string }>;
}) {
  const { "notification-slug": slug } = await params;
  const [data, sidebarAd, settings, channels] = await Promise.all([
    getNotificationBySlug(slug),
    getActiveAdvertisement("sidebar_ad"),
    getSiteSettings(),
    getCommunityChannels(),
  ]);

  if (!data) notFound();

  const { notification: n, vacancies, dates, eligibility, fees, documents, updates, linkedExams, faqs } = data;
  const today = todayInIndia();
  const status = getLiveStatus(n, today);
  const deadline = getDeadlineInfo(n, today);
  const closingLabel = formatDisplayDate(n.application_closing_date);

  const authorityName =
    n.recruitment_boards?.name || n.organisations?.name || n.source_organisation_name || "Official Recruitment Authority";
  const levelLabel =
    n.jurisdiction_level === "central" ? "Central" : n.states?.name || n.union_territories?.name || "State";
  const locationLabel =
    n.job_location ||
    n.states?.name ||
    n.union_territories?.name ||
    (n.jurisdiction_level === "central" ? "All India (Central Govt)" : "India");

  const canonical = buildCanonicalUrl(`/notifications/${n.slug}`, n.canonical_url);
  const applyUrl = isSafeExternalUrl(n.official_application_url) ? n.official_application_url : null;
  const pdfUrl = isSafeExternalUrl(n.official_notification_pdf_url) ? n.official_notification_pdf_url : null;
  const recruitmentUrl = isSafeExternalUrl(n.official_recruitment_url) ? n.official_recruitment_url : null;
  const corrigendumUrl = isSafeExternalUrl(n.official_corrigendum_url) ? n.official_corrigendum_url : null;
  const canApply = Boolean(applyUrl) && status === "application_open";
  const shareText = `${n.title} — ${authorityName}${closingLabel ? ` | Last date: ${closingLabel}` : ""}`;

  /* ---------- Key facts (only verified, non-empty values) ---------- */
  const keyFacts = [
    { label: "Organisation", value: authorityName },
    { label: "Advertisement no.", value: n.advertisement_number },
    { label: "Post", value: n.post_name },
    {
      label: "Vacancies",
      value:
        typeof n.total_vacancies === "number" && n.total_vacancies > 0
          ? n.total_vacancies.toLocaleString("en-IN")
          : n.vacancy_display_text,
    },
    // Qualification and age live in the Eligibility section; repeating them here doubled the page.
    { label: "Salary", value: n.salary_pay_scale },
    { label: "Location", value: locationLabel },
    { label: "Application mode", value: n.application_mode },
    { label: "Last date", value: closingLabel },
  ].filter((row) => row.value !== null && row.value !== undefined && String(row.value).trim() !== "");

  /* ---------- Important dates timeline ---------- */
  const rawDates: Array<{ key: string; label: string; exact: string | null; text: string; type: string }> =
    (dates as DateRow[]).length > 0
      ? (dates as DateRow[]).map((d) => ({
          key: d.id,
          label: d.event_label,
          exact: d.date_precision === "exact" || !d.date_precision ? d.exact_date ?? null : null,
          text: d.display_text,
          type: d.event_type ?? "other",
        }))
      : [
          { key: "release", label: "Notification released", exact: n.notification_release_date ?? null, text: "", type: "notification_release" },
          { key: "opening", label: "Application opens", exact: n.application_opening_date ?? null, text: "", type: "application_opening" },
          { key: "closing", label: "Last date to apply", exact: n.application_closing_date ?? null, text: "To be announced", type: "application_closing" },
          { key: "exam", label: "Examination", exact: n.exam_date ?? null, text: "", type: "examination" },
        ].filter((d) => d.exact || d.type === "application_closing");

  let nextMarked = false;
  const timeline: TimelineItem[] = rawDates.map((d) => {
    const diff = daysUntil(d.exact, today);
    let state: TimelineItem["state"] = "unknown";
    if (diff !== null) {
      if (diff < 0) state = "past";
      else if (!nextMarked) {
        state = "next";
        nextMarked = true;
      } else state = "future";
    }
    return {
      key: d.key,
      label: d.label,
      value: formatDisplayDate(d.exact) ?? (d.text || "To be announced"),
      isDeadline: d.type === "application_closing",
      state,
    };
  });

  /* ---------- Sections present on this page (drives "On this page") ---------- */
  const typedEligibility = eligibility as EligibilityRow[];

  /* ---------- Eligibility: one list, each fact said once ---------- */
  type EligibilityLine = { key: string; label: string; text: string; exactWording?: string };
  const postLines: EligibilityLine[] = typedEligibility
    .map((el) => {
      const official = (el.official_wording || el.educational_qualification || "").trim();
      const plain = (el.simplified_explanation || "").trim();
      return {
        key: String(el.id),
        label: el.post_name || "Requirement",
        text: plain || official,
        // The exact wording is only worth a second look when it differs from the plain version.
        exactWording: plain && official && !sameText(plain, official) ? official : undefined,
      };
    })
    .filter((line) => line.text);
  const qualificationSummary = (n.qualification_summary || "").trim();
  const eligibilityRows: EligibilityLine[] = [];
  if (postLines.length > 1) {
    // Per-post rows already cover the qualification, so the summary would only repeat them.
    eligibilityRows.push(...postLines);
  } else {
    if (qualificationSummary) eligibilityRows.push({ key: "qualification", label: "Qualification", text: qualificationSummary });
    const only = postLines[0];
    if (only && !(qualificationSummary && sameText(only.text, qualificationSummary))) {
      eligibilityRows.push({ ...only, label: qualificationSummary ? "Full requirements" : "Qualification" });
    }
  }
  if (n.age_limit_summary) eligibilityRows.push({ key: "age", label: "Age limit", text: String(n.age_limit_summary) });
  if (n.age_relaxation_summary) {
    eligibilityRows.push({ key: "relaxation", label: "Age relaxation", text: String(n.age_relaxation_summary) });
  }
  const typedVacancies = vacancies as VacancyRow[];
  // Hide a column that no row fills, instead of repeating a placeholder down the table.
  const vacancyHasCategory = typedVacancies.some((v) => v.category_name?.trim());
  const vacancyHasPay = typedVacancies.some((v) => v.pay_level?.trim());
  const typedFees = fees as FeeRow[];
  const typedDocs = (documents as DocRow[])
    .map((doc) => ({ ...doc, url: doc.media_assets?.public_url || doc.external_url || null }))
    .filter((doc) => doc.url && isSafeExternalUrl(doc.url));
  const typedUpdates = updates as UpdateRow[];
  const updatedLabel = formatUpdatedLabel((n.updated_at as string | null) ?? (n.published_at as string | null));
  const freshness = getFreshness(n.published_at as string | null, n.updated_at as string | null);
  const typedExams = (linkedExams as LinkedExam[]).filter((le) => le.exams?.slug);

  const sections = [
    { id: "overview", label: "Overview", show: Boolean(n.short_description || n.full_description_html) },
    { id: "dates", label: "Important dates", show: timeline.length > 0 },
    { id: "eligibility", label: "Eligibility", show: eligibilityRows.length > 0 },
    { id: "vacancies", label: "Vacancies", show: typedVacancies.length > 0 },
    { id: "fees", label: "Application fee", show: typedFees.length > 0 },
    { id: "selection", label: "Selection process", show: Boolean(n.selection_process_html) },
    { id: "apply", label: "How to apply", show: Boolean(n.how_to_apply_html) },
    { id: "documents", label: "Official links", show: true },
    { id: "prepare", label: "Prepare for the exam", show: typedExams.length > 0 },
    { id: "updates", label: "Update history", show: typedUpdates.length > 0 },
    { id: "faqs", label: "FAQs", show: faqs.length > 0 },
  ].filter((s) => s.show);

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
    <div className="bg-[#f8fafc] min-h-screen pb-28 lg:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />

      {/* ---------- Summary bar (sticky under the site header on desktop) ---------- */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-3">
          <Breadcrumb
            items={[
              { name: "Home", path: "/" },
              { name: "Notifications", path: "/notifications" },
              { name: n.title, path: `/notifications/${n.slug}` },
            ]}
          />
          {n.archived_at && (
            <div role="note" className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <p>
                <strong className="font-semibold">This recruitment has finished and is archived.</strong> The details below are kept for
                reference and may not be updated again.
              </p>
              <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1">
                {typedExams[0]?.exams?.slug && (
                  <Link href={`/exams/${typedExams[0].exams.slug}`} className="font-semibold underline underline-offset-2 hover:text-amber-950">
                    {typedExams[0].exams.title ?? "Exam"}: next cycle and preparation
                  </Link>
                )}
                <Link href="/notifications?status=application_open" className="font-semibold underline underline-offset-2 hover:text-amber-950">
                  See notifications open now
                </Link>
              </p>
            </div>
          )}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="min-w-0 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-2 font-semibold text-slate-500">
                  <span className="h-2 w-2 rounded-full bg-[#10b981]" aria-hidden="true" />
                  {authorityName} · {levelLabel}
                </span>
                <StatusBadge status={status} />
                {deadline.label && (
                  <span
                    className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${DEADLINE_TONE_CLASS[deadline.tone]}`}
                  >
                    {deadline.label}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-[-0.03em] leading-tight">{n.title}</h1>
              <p className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                {closingLabel && (
                  <span>
                    Last date: <strong className="text-slate-800 tabular-nums">{closingLabel}</strong>
                  </span>
                )}
                {n.last_verified_at && (
                  <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Checked against the official notification on {formatDisplayDate(String(n.last_verified_at).slice(0, 10))}
                  </span>
                )}
                {updatedLabel &&
                  (typedUpdates.length > 0 ? (
                    <a href="#updates" className="inline-flex items-center gap-1.5 hover:text-slate-800 underline-offset-2 hover:underline">
                      {freshness && (
                        <span className="rounded-full bg-amber-50 border border-amber-200/80 text-amber-800 px-1.5 py-px text-[10px] font-bold uppercase tracking-wider">
                          {freshness === "new" ? "New" : "Updated"}
                        </span>
                      )}
                      {updatedLabel} · see what changed
                    </a>
                  ) : (
                    <span className="inline-flex items-center gap-1.5">
                      {freshness === "new" && (
                        <span className="rounded-full bg-[#111315] text-white px-1.5 py-px text-[10px] font-bold uppercase tracking-wider">
                          New
                        </span>
                      )}
                      {updatedLabel}
                    </span>
                  ))}
              </p>
            </div>

            <div className="hidden lg:flex flex-wrap gap-2 shrink-0">
              {applyUrl && (
                <a
                  href={applyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  {canApply ? "Apply on official site" : "Official application page"}
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              {pdfUrl && (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white hover:border-emerald-300 text-slate-800 px-4 py-2.5 text-sm font-semibold transition"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" /> Notification PDF
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
              <ShareButton title={n.title} text={shareText} url={canonical} />
            </div>
          </div>
        </div>
      </header>

      {/* Jump links for small screens */}
      {sections.length > 2 && (
        <nav aria-label="On this page" className="bg-white border-b border-slate-100">
          <ul className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2 overflow-x-auto">
            {sections.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  className="inline-flex rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:border-emerald-300 hover:text-[#059669] transition"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 lg:gap-8 items-start">
          {/* ---------- Main content ---------- */}
          <article className="min-w-0 space-y-6">
            {(n.short_description || n.full_description_html) && (
              <section id="overview" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Overview</h2>
                {n.short_description && <p className="text-base text-slate-600 leading-relaxed">{n.short_description}</p>}
                {n.full_description_html && (
                  <div
                    className="prose-editorial text-sm sm:text-base mt-3"
                    dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(n.full_description_html) }}
                  />
                )}
                <p className="mt-4 pt-4 border-t border-slate-100 text-xs text-slate-500">
                  Source: {n.source_organisation_name || authorityName}. This page is an editorial summary; always confirm
                  details in the official notification.
                </p>
              </section>
            )}

            {timeline.length > 0 && (
              <section id="dates" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Important dates</h2>
                <ol className="relative">
                  {timeline.map((item, idx) => {
                    const last = idx === timeline.length - 1;
                    const dot =
                      item.isDeadline && item.state !== "past"
                        ? "bg-red-500 ring-4 ring-red-100"
                        : item.state === "past"
                        ? "bg-[#10b981]"
                        : item.state === "next"
                        ? "bg-white border-2 border-[#10b981]"
                        : "bg-white border-2 border-slate-300";
                    return (
                      <li key={item.key} className="relative flex gap-4">
                        <div className="flex flex-col items-center" aria-hidden="true">
                          <span className={`mt-1.5 h-3 w-3 rounded-full shrink-0 ${dot}`} />
                          {!last && <span className="w-px flex-1 bg-slate-200" />}
                        </div>
                        <div className={`flex-1 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 ${last ? "" : "pb-5"}`}>
                          <span className={`text-sm ${item.isDeadline ? "font-bold text-slate-900" : "text-slate-700"}`}>
                            {item.label}
                          </span>
                          <span
                            className={`text-sm tabular-nums ${
                              item.state === "unknown"
                                ? "text-slate-500"
                                : item.isDeadline && item.state !== "past"
                                ? "font-bold text-red-700"
                                : "font-semibold text-slate-900"
                            }`}
                          >
                            {item.value}
                            {item.isDeadline && status === "application_open" && deadline.label ? ` · ${deadline.label}` : ""}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {eligibilityRows.length > 0 && (
              <section id="eligibility" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Eligibility</h2>
                <dl className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-sm">
                  {eligibilityRows.map((row) => (
                    <div key={row.key} className="grid grid-cols-1 sm:grid-cols-[180px_1fr] gap-1 px-4 py-3">
                      <dt className="font-semibold text-slate-700">{row.label}</dt>
                      <dd className="text-slate-900">
                        {row.text}
                        {row.exactWording && (
                          <details className="mt-2">
                            <summary className="cursor-pointer text-xs font-semibold text-slate-500 hover:text-slate-800">
                              Exact wording in the notification
                            </summary>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{row.exactWording}</p>
                          </details>
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {typedVacancies.length > 0 && (
              <section id="vacancies" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Vacancies</h2>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#f8fafc] border-b border-slate-200 text-xs text-slate-500">
                      <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Post</th>
                        {vacancyHasCategory && <th scope="col" className="px-4 py-3 font-semibold">Category</th>}
                        <th scope="col" className="px-4 py-3 font-semibold">Vacancies</th>
                        {vacancyHasPay && <th scope="col" className="px-4 py-3 font-semibold">Pay</th>}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {typedVacancies.map((v) => (
                        <tr key={v.id}>
                          <td className="px-4 py-3 font-medium text-slate-900">{v.post_name}</td>
                          {vacancyHasCategory && <td className="px-4 py-3 text-slate-700">{v.category_name || "—"}</td>}
                          <td className="px-4 py-3 font-semibold text-slate-900 tabular-nums">
                            {v.vacancy_count ?? v.vacancy_note ?? "—"}
                          </td>
                          {vacancyHasPay && <td className="px-4 py-3 text-slate-600">{v.pay_level || "—"}</td>}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {typedFees.length > 0 && (
              <section id="fees" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Application fee</h2>
                <dl className="rounded-xl border border-slate-200 divide-y divide-slate-100 text-sm">
                  {typedFees.map((f) => (
                    <div key={f.id} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr] gap-1 px-4 py-3">
                      <dt className="font-medium text-slate-700">{f.applicant_category}</dt>
                      <dd className="font-semibold text-slate-900">
                        {f.fee_display_text}
                        {f.exemption_note && <span className="block text-xs font-normal text-slate-500">{f.exemption_note}</span>}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {n.selection_process_html && (
              <section id="selection" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Selection process</h2>
                <div
                  className="prose-editorial text-sm sm:text-base"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(n.selection_process_html) }}
                />
              </section>
            )}

            {n.how_to_apply_html && (
              <section id="apply" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>How to apply</h2>
                <div
                  className="prose-editorial text-sm sm:text-base"
                  dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(n.how_to_apply_html) }}
                />
              </section>
            )}

            {/* Official links are never covered by ads or promotions. */}
            <section id="documents" className="scroll-mt-24 rounded-[1.25rem] border border-emerald-200/80 bg-[#ecfdf5] p-6 sm:p-7 space-y-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Official links &amp; documents</h2>
                <p className="text-xs text-slate-600 mt-1">
                  These open the recruiting authority&rsquo;s own website. Always follow the instructions there.
                </p>
              </div>
              <ul className="space-y-2">
                {applyUrl && (
                  <li>
                    <a href={applyUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl bg-white border border-emerald-200/70 px-4 py-3 text-sm font-semibold text-slate-900 hover:border-[#10b981] transition">
                      <span className="inline-flex items-center gap-2"><ExternalLink className="h-4 w-4 text-[#059669]" aria-hidden="true" /> Official application portal</span>
                      <span className="text-xs font-semibold text-[#059669]">Open<span className="sr-only"> (new tab)</span></span>
                    </a>
                  </li>
                )}
                {pdfUrl && (
                  <li>
                    <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl bg-white border border-emerald-200/70 px-4 py-3 text-sm font-semibold text-slate-900 hover:border-[#10b981] transition">
                      <span className="inline-flex items-center gap-2"><FileDown className="h-4 w-4 text-[#059669]" aria-hidden="true" /> Official notification PDF</span>
                      <span className="text-xs font-semibold text-[#059669]">Open<span className="sr-only"> (new tab)</span></span>
                    </a>
                  </li>
                )}
                {corrigendumUrl && (
                  <li>
                    <a href={corrigendumUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl bg-white border border-amber-200/80 px-4 py-3 text-sm font-semibold text-slate-900 hover:border-[#10b981] transition">
                      <span className="inline-flex items-center gap-2"><FileDown className="h-4 w-4 text-amber-600" aria-hidden="true" /> Latest corrigendum</span>
                      <span className="text-xs font-semibold text-[#059669]">Open<span className="sr-only"> (new tab)</span></span>
                    </a>
                  </li>
                )}
                {recruitmentUrl && (
                  <li>
                    <a href={recruitmentUrl} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl bg-white border border-emerald-200/70 px-4 py-3 text-sm font-semibold text-slate-900 hover:border-[#10b981] transition">
                      <span className="inline-flex items-center gap-2"><ExternalLink className="h-4 w-4 text-[#059669]" aria-hidden="true" /> Recruiting authority website</span>
                      <span className="text-xs font-semibold text-[#059669]">Open<span className="sr-only"> (new tab)</span></span>
                    </a>
                  </li>
                )}
                {typedDocs.map((doc) => (
                  <li key={doc.id}>
                    <a href={doc.url as string} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl bg-white border border-emerald-200/70 px-4 py-3 text-sm font-semibold text-slate-900 hover:border-[#10b981] transition">
                      <span className="inline-flex items-center gap-2 min-w-0">
                        <FileText className="h-4 w-4 text-[#059669] shrink-0" aria-hidden="true" />
                        <span className="truncate">{doc.title}</span>
                        <span className="text-xs font-normal text-slate-500 shrink-0">· {doc.language_label}</span>
                      </span>
                      <span className="text-xs font-semibold text-[#059669] shrink-0">Open<span className="sr-only"> (new tab)</span></span>
                    </a>
                  </li>
                ))}
                {!applyUrl && !pdfUrl && !recruitmentUrl && typedDocs.length === 0 && (
                  <li className="text-sm text-slate-600">Official links will be added once the authority publishes them.</li>
                )}
              </ul>
            </section>

            {typedExams.length > 0 && (
              <section id="prepare" className={SECTION_CARD}>
                <h2 className={SECTION_TITLE}>Prepare for the exam</h2>
                {typedExams.map((le) => (
                  <div key={le.exams!.slug} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Link href={`/exams/${le.exams!.slug}`} className="rounded-xl border border-slate-200 p-4 hover:border-emerald-300 transition group">
                      <GraduationCap className="h-5 w-5 text-[#059669]" aria-hidden="true" />
                      <p className="mt-2 text-sm font-bold text-slate-900 group-hover:text-[#059669]">Exam profile</p>
                      <p className="text-xs text-slate-500">{le.exams!.title}: pattern, stages, past cycles</p>
                    </Link>
                    <Link href={`/exams/${le.exams!.slug}/syllabus`} className="rounded-xl border border-slate-200 p-4 hover:border-emerald-300 transition group">
                      <BookOpen className="h-5 w-5 text-[#059669]" aria-hidden="true" />
                      <p className="mt-2 text-sm font-bold text-slate-900 group-hover:text-[#059669]">Syllabus</p>
                      <p className="text-xs text-slate-500">Subject and topic-wise breakdown</p>
                    </Link>
                    <Link href={`/previous-papers/${le.exams!.slug}`} className="rounded-xl border border-slate-200 p-4 hover:border-emerald-300 transition group">
                      <FileText className="h-5 w-5 text-[#059669]" aria-hidden="true" />
                      <p className="mt-2 text-sm font-bold text-slate-900 group-hover:text-[#059669]">Previous papers</p>
                      <p className="text-xs text-slate-500">Year-wise question papers</p>
                    </Link>
                  </div>
                ))}
              </section>
            )}

            {typedUpdates.length > 0 && (
              <section id="updates" className={SECTION_CARD}>
                <h2 className={`${SECTION_TITLE} flex items-center gap-2`}>
                  <History className="h-5 w-5 text-[#1e3a8a]" aria-hidden="true" /> Update history
                </h2>
                <ol className="divide-y divide-slate-100 text-sm">
                  {typedUpdates.map((u) => (
                    <li key={u.id} className="py-3 first:pt-0 last:pb-0 grid grid-cols-1 sm:grid-cols-[120px_1fr] gap-1 sm:gap-4">
                      <span className="text-xs font-semibold text-slate-500 tabular-nums pt-0.5">
                        {formatDisplayDate(String(u.created_at).slice(0, 10))}
                      </span>
                      <div className="space-y-1">
                        <p className="font-semibold text-slate-900">{u.update_title}</p>
                        {u.previous_value && u.new_value && (
                          <p className="text-xs text-slate-600">
                            <s className="text-slate-400">{u.previous_value}</s> → <strong className="text-slate-800">{u.new_value}</strong>
                          </p>
                        )}
                        {!u.previous_value && u.new_value && <p className="text-xs text-slate-700 whitespace-pre-line">{u.new_value}</p>}
                        {u.reason && <p className="text-xs text-slate-500">{u.reason}</p>}
                        {u.source_url && isSafeExternalUrl(u.source_url) && (
                          <a href={u.source_url} target="_blank" rel="noopener noreferrer" className="inline-block text-xs font-semibold text-[#059669] hover:underline">
                            Official notice<span className="sr-only"> (new tab)</span>
                          </a>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {faqs.length > 0 && (
              <div id="faqs" className="scroll-mt-24">
                <FaqAccordion faqs={faqs} />
              </div>
            )}

            <ShareControls title={n.title} url={canonical} organisation={authorityName} closingDate={closingLabel} />

            <div className="rounded-[1.25rem] border border-slate-200/80 bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Spotted a wrong date, fee or link? Tell us and an editor will check it against the official notice.
              </p>
              <ReportIssueButton contentType="notification" contentId={String(n.id)} contentTitle={n.title} variant="pill" />
            </div>

            <div id="mentor" className="scroll-mt-24">
              <LeadCaptureForm
                compact
                heading={`Preparing for ${n.post_name || n.title}?`}
                subheading="Talk to our mentor for exam strategy, syllabus guidance, and batch details."
                defaultExam={n.title}
              />
            </div>
          </article>

          {/* ---------- Right rail ---------- */}
          <aside className="space-y-6">
            {keyFacts.length > 0 && (
              <section aria-labelledby="key-facts" className="bento-card p-6">
                <h2 id="key-facts" className="text-base font-bold text-slate-900 mb-3">Key facts</h2>
                <dl className="divide-y divide-slate-100 text-sm">
                  {keyFacts.map((row) => (
                    <div key={row.label} className="py-2.5 first:pt-0 last:pb-0">
                      <dt className="text-xs text-slate-500">{row.label}</dt>
                      <dd className="font-semibold text-slate-900 break-words">{String(row.value)}</dd>
                    </div>
                  ))}
                </dl>
                {typedExams[0]?.exams?.slug && (
                  <Link
                    href={`/exams/${typedExams[0].exams.slug}`}
                    className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#059669] hover:underline"
                  >
                    {typedExams[0].exams.title} exam profile <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </section>
            )}

            <div className="rounded-[1.25rem] border border-emerald-200/70 bg-[#ecfdf5] p-5 space-y-3">
              <p className="text-sm font-bold text-slate-900 leading-snug">Free mentor call</p>
              <p className="text-xs text-slate-600 leading-relaxed">
                Get a study plan and syllabus guidance for this post. It costs nothing.
              </p>
              <a
                href="#mentor"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
              >
                Talk to a mentor <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>

            <CommunityCard
              channels={pickRelevantChannels(channels, {
                level: n.jurisdiction_level,
                placeSlug: n.states?.slug ?? n.union_territories?.slug ?? null,
                categorySlug: n.job_categories?.slug ?? null,
              })}
              heading="Join our groups"
              text="Our groups post new notifications and reminders before applications close."
            />

            <AdSlot ad={sidebarAd} />
          </aside>
        </div>
      </div>

      {/* ---------- Mobile action bar (sits above the bottom navigation) ---------- */}
      {(applyUrl || pdfUrl) && (
        <div className="lg:hidden fixed inset-x-0 bottom-[3.25rem] z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] text-slate-500">Last date</p>
            <p className="text-sm font-bold text-slate-900 truncate tabular-nums">
              {closingLabel ?? "To be announced"}
              {deadline.label ? <span className="font-semibold text-red-700"> · {deadline.label}</span> : null}
            </p>
          </div>
          <ShareButton title={n.title} text={shareText} url={canonical} className="!px-3" />
          <a
            href={(applyUrl ?? pdfUrl) as string}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2.5 text-sm font-semibold transition shrink-0"
          >
            {applyUrl ? (canApply ? "Apply" : "Official page") : "PDF"}
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      )}
    </div>
  );
}

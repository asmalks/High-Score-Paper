import Link from "next/link";
import { sameText } from "@/lib/text";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  BookMarked,
  CalendarClock,
  ClipboardCheck,
  ExternalLink,
  FileText,
  GraduationCap,
  Mic,
  ShieldCheck,
  Timer,
} from "lucide-react";
import { getExamBySlug, getSiteSettings } from "@/lib/data/public-queries";
import { buildPageMetadata, isSafeExternalUrl } from "@/lib/seo/metadata";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { Breadcrumb } from "@/components/public/Breadcrumb";
import { StatusBadge } from "@/components/public/StatusBadge";
import { FaqAccordion } from "@/components/public/FaqAccordion";
import { LeadCaptureForm } from "@/components/public/LeadCaptureForm";
import { ReportIssueButton } from "@/components/public/ReportIssueButton";
import { formatDisplayDate, formatUpdatedLabel, getLiveStatus, todayInIndia } from "@/lib/notifications/status";

export const revalidate = 300;

/* ---------- Row shapes (loosely typed rows from the CMS) ---------- */
interface StageRow {
  id: string;
  name: string;
  slug?: string;
  stage_order: number;
  description?: string | null;
}
interface EligibilityRow {
  id: string;
  criterion_title: string;
  official_wording?: string | null;
  simplified_explanation: string;
  min_age?: number | null;
  max_age?: number | null;
  age_relaxation_note?: string | null;
  nationality_requirement?: string | null;
}
interface PatternRow {
  id: string;
  exam_stage_id?: string | null;
  paper_name: string;
  subjects_summary?: string | null;
  total_questions?: number | null;
  total_marks?: number | string | null;
  duration_minutes?: number | null;
  negative_marking_note?: string | null;
  exam_mode?: string | null;
}
interface SyllabusRow {
  id: string;
  title: string;
  slug: string;
  exam_stage_id?: string | null;
  is_current?: boolean;
  official_pdf_url?: string | null;
  syllabus_subjects?: Array<{ id: string; title: string; slug: string; description?: string | null; sort_order?: number }>;
}
interface PaperRow {
  id: string;
  title: string;
  slug: string;
  exam_year: number;
  language_label?: string | null;
  paper_type?: string | null;
}
interface MaterialRow {
  id: string;
  title: string;
  slug: string;
  resource_category?: string | null;
  file_type?: string | null;
}
interface LinkedNotification {
  cycle_year?: number | null;
  notifications: {
    id: string;
    title: string;
    slug: string;
    lifecycle_status: string;
    application_opening_date?: string | null;
    application_closing_date?: string | null;
    exam_date?: string | null;
  } | null;
}

const SECTION_CARD = "bento-card p-6 sm:p-7 scroll-mt-24";
const SECTION_TITLE = "text-xl font-bold text-slate-900 mb-4 flex items-center gap-2";
const ICON = "h-5 w-5 text-[#10b981]";

function Html({ html }: { html: string }) {
  return <div className="prose-editorial text-[15px]" dangerouslySetInnerHTML={{ __html: sanitizeRichHtml(html) }} />;
}

function hasHtml(v: unknown): v is string {
  return typeof v === "string" && v.replace(/<[^>]*>/g, "").trim().length > 0;
}

export async function generateMetadata({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const [data, settings] = await Promise.all([getExamBySlug(slug), getSiteSettings()]);
  if (!data) return {};
  const ex = data.exam;
  const name = ex.short_name || ex.title;
  return buildPageMetadata({
    title: `${ex.title}: eligibility, exam pattern, syllabus and previous papers`,
    description:
      [ex.qualification_summary && `Qualification: ${ex.qualification_summary}.`, ex.age_criteria_summary && `Age: ${ex.age_criteria_summary}.`]
        .filter(Boolean)
        .join(" ") ||
      `Complete ${name} roadmap: who can apply, age limit, exam stages and pattern, full syllabus, previous papers, books and preparation plan.`,
    path: `/exams/${ex.slug}`,
    seoTitle: ex.seo_title,
    metaDescription: ex.meta_description,
    canonicalUrl: ex.canonical_url,
    robotsDirective: ex.robots_directive,
    siteName: settings.site_name,
  });
}

export default async function ExamRoadmapPage({ params }: { params: Promise<{ "exam-slug": string }> }) {
  const { "exam-slug": slug } = await params;
  const data = await getExamBySlug(slug);
  if (!data) notFound();

  const ex = data.exam;
  const stages = [...(data.stages as StageRow[])].sort((a, b) => a.stage_order - b.stage_order);
  const eligibility = data.eligibility as EligibilityRow[];
  const patterns = [...(data.patterns as Array<PatternRow & { sort_order?: number | null }>)].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
  );
  const syllabuses = data.syllabuses as SyllabusRow[];
  const pyqs = data.pyqs as PaperRow[];
  const materials = data.materials as MaterialRow[];
  const linked = data.linkedNotifications as LinkedNotification[];
  const faqs = data.faqs;

  const name = ex.short_name || ex.title;
  const today = todayInIndia();
  const level =
    ex.jurisdiction_level === "central" ? "Central" : ex.states?.name || (ex.jurisdiction_level === "ut" ? "Union Territory" : "State");
  const conductedBy = ex.organisations?.name || ex.recruitment_boards?.name || null;
  const officialWebsite = isSafeExternalUrl(ex.official_website) ? (ex.official_website as string) : null;
  const updatedLabel = formatUpdatedLabel((ex.updated_at as string | null) ?? (ex.published_at as string | null));

  /* ---------- Notifications: newest cycle first, live status ---------- */
  const notifications = linked
    .filter((l) => l.notifications)
    .map((l) => ({ ...l.notifications!, cycle_year: l.cycle_year, status: getLiveStatus(l.notifications!, today) }))
    .sort((a, b) => (b.cycle_year ?? 0) - (a.cycle_year ?? 0));
  const activeNotification = notifications.find((n) => n.status === "application_open" || n.status === "application_upcoming");

  /* ---------- Syllabus grouped by stage ---------- */
  const stageName = (id?: string | null) => stages.find((s) => s.id === id)?.name;
  const stageOrder = (id?: string | null) => stages.find((s) => s.id === id)?.stage_order ?? 99;
  const currentSyllabuses = syllabuses
    .filter((s) => s.is_current !== false)
    .sort((a, b) => stageOrder(a.exam_stage_id) - stageOrder(b.exam_stage_id));
  const patternsByStage = new Map<string, PatternRow[]>();
  for (const p of patterns) {
    const key = p.exam_stage_id ?? "none";
    patternsByStage.set(key, [...(patternsByStage.get(key) ?? []), p]);
  }

  /* ---------- Roadmap steps ---------- */
  const steps: Array<{ title: string; detail?: string | null; href: string }> = [
    { title: "Check eligibility", detail: ex.qualification_summary, href: "#eligibility" },
    ...stages.map((s) => ({ title: s.name, detail: s.description, href: patterns.length > 0 ? "#pattern" : "#syllabus" })),
    { title: "Final selection", detail: ex.has_interview ? "Merit list after the interview" : "Merit list from the exam", href: "#notifications" },
  ];

  /* ---------- Sections present (drives "On this page") ---------- */
  const sections = [
    { id: "roadmap", label: "Roadmap", show: true },
    { id: "overview", label: "Overview", show: hasHtml(ex.introduction_html) || hasHtml(ex.overview_html) },
    { id: "eligibility", label: "Eligibility & age", show: eligibility.length > 0 || Boolean(ex.age_criteria_summary || ex.qualification_summary) },
    { id: "pattern", label: "Exam pattern", show: patterns.length > 0 },
    { id: "syllabus", label: "Syllabus", show: currentSyllabuses.length > 0 },
    { id: "optional", label: "Optional subjects", show: hasHtml(ex.optional_subjects_html) },
    { id: "papers", label: "Previous papers", show: true },
    { id: "books", label: "Books", show: hasHtml(ex.recommended_books_html) },
    { id: "timetable", label: "Preparation plan", show: hasHtml(ex.preparation_strategy_html) },
    { id: "mock-tests", label: "Mock tests", show: true },
    { id: "interview", label: "Interview", show: Boolean(ex.has_interview) },
    { id: "cutoffs", label: "Cut-offs & salary", show: hasHtml(ex.cutoffs_html) || Boolean(ex.salary_summary) },
    { id: "notifications", label: "Notifications", show: true },
    { id: "faqs", label: "FAQs", show: faqs.length > 0 },
  ].filter((s) => s.show);

  const keyFacts: Array<[string, string | null | undefined]> = [
    ["Conducted by", conductedBy],
    ["Category", ex.exam_categories?.name],
    ["Level", level],
    ["Qualification", ex.qualification_summary],
    ["Age limit", ex.age_criteria_summary],
    ["Attempts", ex.attempts_summary],
    ["How often", ex.frequency_summary],
    ["Posts", ex.posts_summary],
    ["Salary", ex.salary_summary],
  ];

  return (
    <div className="bg-[#f8fafc] min-h-screen">
      {/* ---------- Header ---------- */}
      <header className="bg-white border-b border-slate-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-3">
          <Breadcrumb
            items={[
              { name: "Home", path: "/" },
              { name: "Exams", path: "/exams" },
              ...(ex.exam_categories?.slug
                ? [{ name: ex.exam_categories.name as string, path: `/exams/category/${ex.exam_categories.slug}` }]
                : []),
              { name: name as string, path: `/exams/${ex.slug}` },
            ]}
          />
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
            <div className="min-w-0 space-y-2.5">
              <p className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500">
                <span className="h-2 w-2 rounded-full bg-[#10b981]" aria-hidden="true" />
                {ex.exam_categories?.name ?? "Exam"} · {level}
                {conductedBy && <> · {conductedBy}</>}
              </p>
              <h1 className="text-2xl sm:text-3xl lg:text-[2.1rem] font-extrabold text-slate-900 leading-tight tracking-tight">
                {ex.title}
              </h1>
              <p className="text-xs text-slate-500 flex flex-wrap gap-x-4 gap-y-1">
                {ex.last_verified_at && (
                  <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Checked against the official notification on {formatDisplayDate(String(ex.last_verified_at).slice(0, 10))}
                  </span>
                )}
                {updatedLabel && <span>{updatedLabel}</span>}
              </p>
            </div>
            <div className="flex flex-wrap gap-2 shrink-0">
              {activeNotification && (
                <Link
                  href={`/notifications/${activeNotification.slug}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  <CalendarClock className="h-4 w-4" aria-hidden="true" /> Latest notification
                </Link>
              )}
              {currentSyllabuses.length > 0 && (
                <Link
                  href={`/exams/${ex.slug}/syllabus`}
                  className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                    activeNotification
                      ? "border border-slate-200 bg-white text-slate-800 hover:border-emerald-300"
                      : "bg-[#111315] hover:bg-[#10b981] text-white"
                  }`}
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" /> Full syllabus
                </Link>
              )}
              {officialWebsite && (
                <a
                  href={officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white text-slate-700 px-5 py-2.5 text-sm font-semibold hover:border-emerald-300 transition"
                >
                  Official website <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>
      </header>

      <nav aria-label="On this page" className="bg-white border-b border-slate-100">
        <ul className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex gap-2 overflow-x-auto [scrollbar-width:none]">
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

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_300px] gap-6 lg:gap-8 items-start">
          <div className="space-y-6 min-w-0">
            {/* ---------- Roadmap ---------- */}
            <section id="roadmap" className={SECTION_CARD} aria-labelledby="roadmap-heading">
              <h2 id="roadmap-heading" className={SECTION_TITLE}>
                <ClipboardCheck className={ICON} aria-hidden="true" /> Your roadmap to {name}
              </h2>
              <ol className="relative space-y-0">
                {steps.map((step, i) => (
                  <li key={`${step.title}-${i}`} className="relative flex gap-4 pb-5 last:pb-0">
                    {i < steps.length - 1 && (
                      <span className="absolute left-[15px] top-8 bottom-0 w-px bg-emerald-200" aria-hidden="true" />
                    )}
                    <span
                      className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        i === steps.length - 1 ? "bg-[#111315] text-white" : "bg-[#ecfdf5] text-[#047857] border border-emerald-200"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="pt-1 min-w-0">
                      <a href={step.href} className="font-semibold text-slate-900 hover:text-[#059669]">
                        {step.title}
                      </a>
                      {step.detail && <p className="text-sm text-slate-600 mt-0.5">{step.detail}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* ---------- Overview ---------- */}
            {(hasHtml(ex.introduction_html) || hasHtml(ex.overview_html)) && (
              <section id="overview" className={SECTION_CARD} aria-labelledby="overview-heading">
                <h2 id="overview-heading" className={SECTION_TITLE}>
                  Overview
                </h2>
                <div className="space-y-4">
                  {hasHtml(ex.introduction_html) && <Html html={ex.introduction_html} />}
                  {hasHtml(ex.overview_html) && <Html html={ex.overview_html} />}
                </div>
              </section>
            )}

            {/* ---------- Eligibility ---------- */}
            {(eligibility.length > 0 || ex.age_criteria_summary || ex.qualification_summary) && (
              <section id="eligibility" className={SECTION_CARD} aria-labelledby="eligibility-heading">
                <h2 id="eligibility-heading" className={SECTION_TITLE}>
                  <GraduationCap className={ICON} aria-hidden="true" /> Eligibility and age limit
                </h2>
                <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                  {[
                    ["Qualification", ex.qualification_summary],
                    ["Age limit", ex.age_criteria_summary],
                    ["Attempts", ex.attempts_summary],
                  ]
                    .filter(([, v]) => v)
                    .map(([label, value]) => (
                      <div key={label as string} className="rounded-xl bg-[#f8fafc] border border-slate-100 px-4 py-3">
                        <dt className="text-xs font-semibold text-slate-500">{label}</dt>
                        <dd className="text-sm font-semibold text-slate-900 mt-0.5">{value}</dd>
                      </div>
                    ))}
                </dl>
                {eligibility.length > 0 && (
                  <ul className="space-y-3">
                    {eligibility.map((el) => (
                      <li key={el.id} className="rounded-xl border border-slate-200/80 p-4 space-y-2">
                        <p className="font-semibold text-slate-900">{el.criterion_title}</p>
                        {(el.simplified_explanation || el.official_wording) && (
                          <p className="text-sm text-slate-700">{el.simplified_explanation || el.official_wording}</p>
                        )}
                        {/* The exact wording is only worth showing when it says something the plain version doesn't. */}
                        {el.simplified_explanation && el.official_wording && !sameText(el.simplified_explanation, el.official_wording) && (
                          <details className="text-xs">
                            <summary className="cursor-pointer font-semibold text-slate-500 hover:text-slate-800">
                              Exact wording in the notification
                            </summary>
                            <p className="mt-1.5 leading-relaxed text-slate-600">{el.official_wording}</p>
                          </details>
                        )}
                        {(el.min_age || el.max_age) && (
                          <p className="text-xs text-slate-600">
                            Age: {el.min_age ?? "—"} to {el.max_age ?? "—"} years
                            {el.age_relaxation_note ? `. ${el.age_relaxation_note}` : ""}
                          </p>
                        )}
                        {el.nationality_requirement && <p className="text-xs text-slate-600">{el.nationality_requirement}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}

            {/* ---------- Exam pattern ---------- */}
            {patterns.length > 0 && (
              <section id="pattern" className={SECTION_CARD} aria-labelledby="pattern-heading">
                <h2 id="pattern-heading" className={SECTION_TITLE}>
                  <Timer className={ICON} aria-hidden="true" /> Exam pattern
                </h2>
                <div className="space-y-6">
                  {[...stages.map((s) => s.id), "none"]
                    .filter((key) => patternsByStage.has(key))
                    .map((key) => {
                      const rows = patternsByStage.get(key)!;
                      const notes = Array.from(new Set(rows.map((r) => r.negative_marking_note).filter(Boolean)));
                      return (
                        <div key={key} className="space-y-2">
                          {key !== "none" && <h3 className="text-base font-bold text-slate-800">{stageName(key)}</h3>}
                          <div className="overflow-x-auto rounded-xl border border-slate-200/80">
                            <table className="w-full text-sm text-left min-w-[34rem]">
                              <thead className="bg-[#f8fafc] text-xs uppercase tracking-wider text-slate-500">
                                <tr>
                                  <th scope="col" className="px-4 py-2.5 font-semibold">Paper</th>
                                  <th scope="col" className="px-4 py-2.5 font-semibold">Subjects</th>
                                  <th scope="col" className="px-4 py-2.5 font-semibold text-right">Questions</th>
                                  <th scope="col" className="px-4 py-2.5 font-semibold text-right">Marks</th>
                                  <th scope="col" className="px-4 py-2.5 font-semibold text-right">Time</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-100">
                                {rows.map((p) => (
                                  <tr key={p.id}>
                                    <td className="px-4 py-3 font-semibold text-slate-900">{p.paper_name}</td>
                                    <td className="px-4 py-3 text-slate-700">{p.subjects_summary || "—"}</td>
                                    <td className="px-4 py-3 text-right tabular-nums">{p.total_questions ?? "—"}</td>
                                    <td className="px-4 py-3 text-right tabular-nums">{p.total_marks != null ? Number(p.total_marks) : "—"}</td>
                                    <td className="px-4 py-3 text-right tabular-nums whitespace-nowrap">
                                      {p.duration_minutes ? `${p.duration_minutes} min` : "—"}
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                          {notes.map((n) => (
                            <p key={n} className="text-xs text-slate-600">
                              <strong className="text-slate-800">Negative marking:</strong> {n}
                            </p>
                          ))}
                        </div>
                      );
                    })}
                </div>
                {hasHtml(ex.selection_procedure_html) && (
                  <div className="mt-6 pt-5 border-t border-slate-100">
                    <h3 className="text-base font-bold text-slate-800 mb-2">How selection works</h3>
                    <Html html={ex.selection_procedure_html} />
                  </div>
                )}
              </section>
            )}

            {/* ---------- Syllabus by stage ---------- */}
            {currentSyllabuses.length > 0 && (
              <section id="syllabus" className={SECTION_CARD} aria-labelledby="syllabus-heading">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <h2 id="syllabus-heading" className={`${SECTION_TITLE} mb-0`}>
                    <BookOpen className={ICON} aria-hidden="true" /> Syllabus
                  </h2>
                  <Link href={`/exams/${ex.slug}/syllabus`} className="text-sm font-semibold text-[#059669] hover:underline">
                    Complete syllabus →
                  </Link>
                </div>
                <div className="space-y-5">
                  {currentSyllabuses.map((syl) => (
                    <div key={syl.id} className="space-y-2">
                      <h3 className="text-base font-bold text-slate-800">
                        {stageName(syl.exam_stage_id) ? `${stageName(syl.exam_stage_id)} syllabus` : syl.title}
                      </h3>
                      {syl.syllabus_subjects && syl.syllabus_subjects.length > 0 ? (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          {[...syl.syllabus_subjects]
                            .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
                            .map((sub) => (
                              <li key={sub.id}>
                                <Link
                                  href={`/exams/${ex.slug}/syllabus/${sub.slug}`}
                                  className="block h-full rounded-xl border border-slate-200/80 px-4 py-3 hover:border-emerald-300 transition"
                                >
                                  <span className="font-semibold text-sm text-slate-900">{sub.title}</span>
                                  {sub.description && <span className="block text-xs text-slate-500 mt-0.5 line-clamp-2">{sub.description}</span>}
                                </Link>
                              </li>
                            ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-slate-500">Topic-wise breakdown is being added.</p>
                      )}
                      {isSafeExternalUrl(syl.official_pdf_url) && (
                        <a
                          href={syl.official_pdf_url as string}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] hover:underline"
                        >
                          <FileText className="h-3.5 w-3.5" aria-hidden="true" /> Official syllabus PDF
                        </a>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {hasHtml(ex.optional_subjects_html) && (
              <section id="optional" className={SECTION_CARD} aria-labelledby="optional-heading">
                <h2 id="optional-heading" className={SECTION_TITLE}>
                  Optional subjects
                </h2>
                <Html html={ex.optional_subjects_html} />
              </section>
            )}

            {/* ---------- Previous papers ---------- */}
            <section id="papers" className={SECTION_CARD} aria-labelledby="papers-heading">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h2 id="papers-heading" className={`${SECTION_TITLE} mb-0`}>
                  <FileText className={ICON} aria-hidden="true" /> Previous year papers
                </h2>
                {pyqs.length > 0 && (
                  <Link href={`/previous-papers/${ex.slug}`} className="text-sm font-semibold text-[#059669] hover:underline">
                    All papers →
                  </Link>
                )}
              </div>
              {pyqs.length > 0 ? (
                <ul className="divide-y divide-slate-100">
                  {pyqs.map((p) => (
                    <li key={p.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3 text-sm">
                      <Link href={`/previous-papers/${ex.slug}`} className="font-medium text-slate-800 hover:text-[#059669]">
                        {p.title}
                      </Link>
                      <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                        {p.exam_year}
                        {p.paper_type ? ` · ${p.paper_type}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-600">
                  Papers for {name} are being added. Official papers and answer keys are usually published on the conducting
                  body&apos;s website after each exam.
                </p>
              )}
              {materials.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h3 className="text-sm font-bold text-slate-800 mb-2">Study materials</h3>
                  <ul className="flex flex-wrap gap-2">
                    {materials.map((m) => (
                      <li key={m.id}>
                        <Link
                          href={`/study-materials/${m.slug}`}
                          className="inline-flex rounded-full border border-slate-200 px-3 py-1 text-xs font-semibold text-slate-700 hover:border-emerald-300 hover:text-[#059669] transition"
                        >
                          {m.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                <Link href={`/gk/exam/${ex.slug}`} className="text-[#059669] hover:underline">
                  GK notes for {name} →
                </Link>
                <Link href={`/exams/${ex.slug}/syllabus`} className="text-slate-700 hover:text-[#059669]">
                  Track your syllabus →
                </Link>
              </div>
            </section>

            {hasHtml(ex.recommended_books_html) && (
              <section id="books" className={SECTION_CARD} aria-labelledby="books-heading">
                <h2 id="books-heading" className={SECTION_TITLE}>
                  <BookMarked className={ICON} aria-hidden="true" /> Recommended books
                </h2>
                <Html html={ex.recommended_books_html} />
              </section>
            )}

            {hasHtml(ex.preparation_strategy_html) && (
              <section id="timetable" className={SECTION_CARD} aria-labelledby="timetable-heading">
                <h2 id="timetable-heading" className={SECTION_TITLE}>
                  <CalendarClock className={ICON} aria-hidden="true" /> Preparation plan
                </h2>
                <Html html={ex.preparation_strategy_html} />
              </section>
            )}

            {/* ---------- Mock tests ---------- */}
            <section id="mock-tests" className={SECTION_CARD} aria-labelledby="mock-heading">
              <h2 id="mock-heading" className={SECTION_TITLE}>
                <ClipboardCheck className={ICON} aria-hidden="true" /> Mock tests
              </h2>
              {isSafeExternalUrl(ex.mock_tests_url) ? (
                <a
                  href={ex.mock_tests_url as string}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-5 py-2.5 text-sm font-semibold transition"
                >
                  Take a {name} mock test <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-slate-600 max-w-prose">
                    Online mock tests on High Score Paper are on the way. Until then, a mentor can suggest a test series that
                    matches the {name} pattern.
                  </p>
                  <a
                    href="#mentor"
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
                  >
                    Ask a mentor <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </section>

            {/* ---------- Interview ---------- */}
            {ex.has_interview && (
              <section id="interview" className={SECTION_CARD} aria-labelledby="interview-heading">
                <h2 id="interview-heading" className={SECTION_TITLE}>
                  <Mic className={ICON} aria-hidden="true" /> Interview preparation
                </h2>
                {hasHtml(ex.interview_html) ? (
                  <Html html={ex.interview_html} />
                ) : (
                  <p className="text-sm text-slate-600">
                    {name} ends with an interview. A full guide to the interview stage is being added.
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <a
                    href="#mentor"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
                  >
                    Book a mock interview <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                  <Link
                    href={`/interview-corner?exam=${ex.slug}#experiences-heading`}
                    className="inline-flex items-center rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-800 hover:border-emerald-300 hover:text-[#059669] transition"
                  >
                    Questions candidates were asked
                  </Link>
                </div>
              </section>
            )}

            {(hasHtml(ex.cutoffs_html) || ex.salary_summary) && (
              <section id="cutoffs" className={SECTION_CARD} aria-labelledby="cutoffs-heading">
                <h2 id="cutoffs-heading" className={SECTION_TITLE}>
                  Cut-offs and salary
                </h2>
                {ex.salary_summary && (
                  <p className="text-sm text-slate-700 mb-4">
                    <strong className="text-slate-900">Salary:</strong> {ex.salary_summary}
                  </p>
                )}
                {hasHtml(ex.cutoffs_html) && <Html html={ex.cutoffs_html} />}
              </section>
            )}

            {/* ---------- Official notifications ---------- */}
            <section id="notifications" className={SECTION_CARD} aria-labelledby="notifications-heading">
              <h2 id="notifications-heading" className={SECTION_TITLE}>
                <CalendarClock className={ICON} aria-hidden="true" /> Official notifications
              </h2>
              {notifications.length > 0 ? (
                <ul className="space-y-2">
                  {notifications.map((n) => (
                    <li key={n.id}>
                      <Link
                        href={`/notifications/${n.slug}`}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 px-4 py-3 hover:border-emerald-300 transition"
                      >
                        <span className="min-w-0">
                          <span className="block text-xs font-semibold text-slate-500">{n.cycle_year ?? "Cycle"}</span>
                          <span className="block text-sm font-semibold text-slate-900">{n.title}</span>
                        </span>
                        <span className="flex items-center gap-2">
                          {n.application_closing_date && (
                            <span className="text-xs text-slate-500">Last date {formatDisplayDate(n.application_closing_date)}</span>
                          )}
                          <StatusBadge status={n.status} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-600">
                  No {name} notification is open right now. When the next one is published it will appear here and on the{" "}
                  <Link href="/government-jobs" className="font-semibold text-[#059669] hover:underline">
                    jobs listing
                  </Link>
                  .
                </p>
              )}
            </section>

            {faqs.length > 0 && (
              <div id="faqs" className="scroll-mt-24">
                <FaqAccordion faqs={faqs} />
              </div>
            )}

            <div className="rounded-[1.25rem] border border-slate-200/80 bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-600">Something on this page out of date? Tell us and an editor will check it.</p>
              <ReportIssueButton contentType="exam" contentId={String(ex.id)} contentTitle={ex.title} variant="pill" />
            </div>

            <div id="mentor" className="scroll-mt-24">
              <LeadCaptureForm
                compact
                defaultExam={ex.title}
                heading={`Preparing for ${name}?`}
                subheading="Get a study plan, test series suggestions and syllabus guidance from a mentor, free."
              />
            </div>
          </div>

          {/* ---------- Right rail ---------- */}
          <aside className="space-y-4">
            <div className="bento-card p-5">
              <h2 className="text-base font-bold text-slate-900 mb-3">Key facts</h2>
              <dl className="divide-y divide-slate-100">
                {keyFacts
                  .filter(([, v]) => v)
                  .map(([label, value]) => (
                    <div key={label} className="py-2.5 first:pt-0 last:pb-0">
                      <dt className="text-xs text-slate-500">{label}</dt>
                      <dd className="text-sm font-semibold text-slate-900">{value}</dd>
                    </div>
                  ))}
              </dl>
              {officialWebsite && (
                <a
                  href={officialWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#059669] hover:underline"
                >
                  Official website <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              )}
            </div>

            {activeNotification && (
              <Link
                href={`/notifications/${activeNotification.slug}`}
                className="block bento-card p-5 space-y-2 hover:border-emerald-300 transition"
              >
                <span className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Current notification</span>
                  <StatusBadge status={activeNotification.status} />
                </span>
                <span className="block text-sm font-bold text-slate-900">{activeNotification.title}</span>
                {activeNotification.application_closing_date && (
                  <span className="block text-xs text-slate-600">
                    Last date {formatDisplayDate(activeNotification.application_closing_date)}
                  </span>
                )}
              </Link>
            )}

            <div className="rounded-[1.25rem] border border-emerald-200/70 bg-[#ecfdf5] p-5 space-y-3">
              <p className="text-sm font-bold text-slate-900">Compare {name} with other exams</p>
              <Link
                href={`/exams/compare?exams=${ex.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] hover:bg-[#10b981] text-white px-4 py-2 text-xs font-semibold transition"
              >
                Compare exams <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

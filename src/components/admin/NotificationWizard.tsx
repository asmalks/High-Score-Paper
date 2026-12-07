"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { SeoFieldsPanel } from "@/components/admin/SeoFieldsPanel";
import { slugify } from "@/lib/seo/metadata";
import { ChevronLeft, ChevronRight, Save, CheckCircle2, Plus, Trash2 } from "lucide-react";

interface OptionItem {
  id: string;
  name: string;
  title?: string;
}

interface NotificationWizardProps {
  mode: "create" | "edit";
  initialData?: Record<string, unknown>;
  initialQualifications?: string[];
  initialExamId?: string | null;
  initialVacancies?: Array<{ post_name: string; category_name: string; vacancy_count: string | number; pay_level: string }>;
  initialDates?: Array<{ event_type: string; event_label: string; exact_date: string; date_precision: string; display_text: string }>;
  initialFees?: Array<{ applicant_category: string; fee_display_text: string; exemption_note: string }>;
  initialEligibility?: Array<{ post_name: string; educational_qualification: string; official_wording: string; simplified_explanation: string }>;
  initialDocuments?: Array<{ document_type: string; title: string; language_label: string; external_url: string }>;
  canPublish: boolean;
  taxonomies: {
    organisations: OptionItem[];
    boards: OptionItem[];
    departments: OptionItem[];
    states: OptionItem[];
    uts: OptionItem[];
    jobCategories: OptionItem[];
    employmentTypes: OptionItem[];
    qualifications: OptionItem[];
    exams: OptionItem[];
    officialSources: OptionItem[];
  };
}

const STEPS = [
  "Basic Info",
  "Organisation",
  "Recruitment",
  "Eligibility",
  "Important Dates",
  "Vacancies",
  "Selection Process",
  "Official Sources",
  "Linked Exam",
  "SEO",
  "Preview & Publish",
];

export function NotificationWizard({
  mode,
  initialData = {},
  initialQualifications = [],
  initialExamId = null,
  initialVacancies = [],
  initialDates = [],
  initialFees = [],
  initialEligibility = [],
  initialDocuments = [],
  canPublish,
  taxonomies,
}: NotificationWizardProps) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    title: String(initialData.title ?? ""),
    slug: String(initialData.slug ?? ""),
    short_description: String(initialData.short_description ?? ""),
    full_description_html: String(initialData.full_description_html ?? ""),
    advertisement_number: String(initialData.advertisement_number ?? ""),
    post_name: String(initialData.post_name ?? ""),
    organisation_id: String(initialData.organisation_id ?? ""),
    recruitment_board_id: String(initialData.recruitment_board_id ?? ""),
    department_id: String(initialData.department_id ?? ""),
    jurisdiction_level: String(initialData.jurisdiction_level ?? "central"),
    state_id: String(initialData.state_id ?? ""),
    ut_id: String(initialData.ut_id ?? ""),
    job_category_id: String(initialData.job_category_id ?? ""),
    employment_type_id: String(initialData.employment_type_id ?? ""),
    publication_status: String(initialData.publication_status ?? "draft"),
    lifecycle_status: String(initialData.lifecycle_status ?? "application_upcoming"),
    lifecycle_override_reason: String(initialData.lifecycle_override_reason ?? ""),
    total_vacancies: initialData.total_vacancies !== undefined && initialData.total_vacancies !== null ? String(initialData.total_vacancies) : "",
    vacancy_display_text: String(initialData.vacancy_display_text ?? ""),
    qualification_summary: String(initialData.qualification_summary ?? ""),
    required_experience: String(initialData.required_experience ?? ""),
    age_limit_summary: String(initialData.age_limit_summary ?? ""),
    age_relaxation_summary: String(initialData.age_relaxation_summary ?? ""),
    salary_pay_scale: String(initialData.salary_pay_scale ?? ""),
    job_location: String(initialData.job_location ?? ""),
    application_mode: String(initialData.application_mode ?? "Online"),
    selection_process_html: String(initialData.selection_process_html ?? ""),
    exam_stages_summary: String(initialData.exam_stages_summary ?? ""),
    how_to_apply_html: String(initialData.how_to_apply_html ?? ""),
    required_documents_html: String(initialData.required_documents_html ?? ""),
    notification_release_date: String(initialData.notification_release_date ?? ""),
    application_opening_date: String(initialData.application_opening_date ?? ""),
    application_closing_date: String(initialData.application_closing_date ?? ""),
    exam_date: String(initialData.exam_date ?? ""),
    official_source_id: String(initialData.official_source_id ?? ""),
    source_organisation_name: String(initialData.source_organisation_name ?? ""),
    official_recruitment_url: String(initialData.official_recruitment_url ?? ""),
    official_notification_pdf_url: String(initialData.official_notification_pdf_url ?? ""),
    official_application_url: String(initialData.official_application_url ?? ""),
    official_corrigendum_url: String(initialData.official_corrigendum_url ?? ""),
    official_result_url: String(initialData.official_result_url ?? ""),
    source_publication_date: String(initialData.source_publication_date ?? ""),
    is_featured: Boolean(initialData.is_featured ?? false),
    seo_title: String(initialData.seo_title ?? ""),
    meta_description: String(initialData.meta_description ?? ""),
    canonical_url: String(initialData.canonical_url ?? ""),
    og_title: String(initialData.og_title ?? ""),
    og_description: String(initialData.og_description ?? ""),
    robots_directive: String(initialData.robots_directive ?? "index,follow"),
    update_reason: "",
  });

  const [qualificationIds, setQualificationIds] = useState<string[]>(initialQualifications);
  const [linkedExamId, setLinkedExamId] = useState<string>(initialExamId ?? "");
  const [vacancies, setVacancies] = useState(initialVacancies);
  const [dates, setDates] = useState(initialDates);
  const [fees, setFees] = useState(initialFees);
  const [eligibility, setEligibility] = useState(initialEligibility);
  const [documents, setDocuments] = useState(initialDocuments);

  function setField(key: string, value: unknown) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function toggleQual(qid: string) {
    setQualificationIds((prev) =>
      prev.includes(qid) ? prev.filter((id) => id !== qid) : [...prev, qid]
    );
  }

  async function saveNotification(targetStatus?: string) {
    setError(null);
    setSuccessMsg(null);
    setSaving(true);

    const payload = {
      ...form,
      slug: form.slug.trim() || slugify(form.title),
      publication_status: targetStatus ?? form.publication_status,
      organisation_id: form.organisation_id || null,
      recruitment_board_id: form.recruitment_board_id || null,
      department_id: form.department_id || null,
      state_id: form.state_id || null,
      ut_id: form.ut_id || null,
      job_category_id: form.job_category_id || null,
      employment_type_id: form.employment_type_id || null,
      official_source_id: form.official_source_id || null,
      total_vacancies: form.total_vacancies ? Number(form.total_vacancies) : null,
      notification_release_date: form.notification_release_date || null,
      application_opening_date: form.application_opening_date || null,
      application_closing_date: form.application_closing_date || null,
      exam_date: form.exam_date || null,
      source_publication_date: form.source_publication_date || null,
      official_recruitment_url: form.official_recruitment_url || null,
      official_notification_pdf_url: form.official_notification_pdf_url || null,
      official_application_url: form.official_application_url || null,
      official_corrigendum_url: form.official_corrigendum_url || null,
      official_result_url: form.official_result_url || null,
      canonical_url: form.canonical_url || null,
      qualification_ids: qualificationIds,
      linked_exam_id: linkedExamId || null,
      vacancies,
      dates,
      fees,
      eligibility,
      documents,
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/notifications"
          : `/api/admin/notifications/${String(initialData.id)}`;
      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error ?? "Failed to save notification.");
        setSaving(false);
        return;
      }

      setSuccessMsg(`Saved (${json.item.publication_status}).`);
      if (mode === "create" && json.item?.id) {
        router.push(`/admin/notifications/${json.item.id}/edit`);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Stepper Header */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 overflow-x-auto">
        <div className="flex items-center gap-2 min-w-max">
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                step === idx
                  ? "bg-[#1e3a8a] text-white"
                  : idx < step
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {idx + 1}. {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3.5 text-sm text-red-700">{error}</div>
      )}
      {successMsg && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4" />
          {successMsg}
        </div>
      )}

      {/* Step Content */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-5">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 1: Basic Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notification Title *</label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => {
                    setField("title", e.target.value);
                    if (mode === "create" && !form.slug) {
                      setField("slug", slugify(e.target.value));
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="e.g., SSC CGL 2026 Recruitment Notification"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">URL Slug *</label>
                <input
                  type="text"
                  value={form.slug}
                  onChange={(e) => setField("slug", slugify(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Short Description</label>
              <textarea
                rows={3}
                value={form.short_description}
                onChange={(e) => setField("short_description", e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                placeholder="Concise verified summary of the recruitment notice..."
              />
            </div>
            <RichTextEditor
              label="Full Overview Description"
              value={form.full_description_html}
              onChange={(val) => setField("full_description_html", val)}
            />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 2: Organisation &amp; Jurisdiction</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Jurisdiction Level</label>
                <select
                  value={form.jurisdiction_level}
                  onChange={(e) => setField("jurisdiction_level", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="central">Central Government</option>
                  <option value="state">State Government</option>
                  <option value="ut">Union Territory</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">State (if State Govt)</label>
                <select
                  value={form.state_id}
                  onChange={(e) => setField("state_id", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">— Select State —</option>
                  {taxonomies.states.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Union Territory (if UT)</label>
                <select
                  value={form.ut_id}
                  onChange={(e) => setField("ut_id", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">— Select UT —</option>
                  {taxonomies.uts.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Organisation</label>
                <select
                  value={form.organisation_id}
                  onChange={(e) => setField("organisation_id", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">— Select Organisation —</option>
                  {taxonomies.organisations.map((o) => (
                    <option key={o.id} value={o.id}>{o.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Recruitment Board</label>
                <select
                  value={form.recruitment_board_id}
                  onChange={(e) => setField("recruitment_board_id", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">— Select Board —</option>
                  {taxonomies.boards.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Job Category</label>
                <select
                  value={form.job_category_id}
                  onChange={(e) => setField("job_category_id", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
                >
                  <option value="">— Select Category —</option>
                  {taxonomies.jobCategories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 3: Recruitment Details &amp; Fees</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Advertisement Number</label>
                <input type="text" value={form.advertisement_number} onChange={(e) => setField("advertisement_number", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Post Name(s)</label>
                <input type="text" value={form.post_name} onChange={(e) => setField("post_name", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Employment Type</label>
                <select value={form.employment_type_id} onChange={(e) => setField("employment_type_id", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="">— Select Type —</option>
                  {taxonomies.employmentTypes.map((et) => (
                    <option key={et.id} value={et.id}>{et.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Salary / Pay Scale</label>
                <input type="text" value={form.salary_pay_scale} onChange={(e) => setField("salary_pay_scale", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="e.g., Pay Level 4 (Refer to official notice)" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Job Location</label>
                <input type="text" value={form.job_location} onChange={(e) => setField("job_location", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Application Mode</label>
                <select value={form.application_mode} onChange={(e) => setField("application_mode", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="Online">Online</option>
                  <option value="Offline">Offline</option>
                  <option value="Email">Email</option>
                  <option value="Walk-in">Walk-in</option>
                  <option value="Mixed">Mixed</option>
                  <option value="Refer to official notification">Refer to official notification</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Application Fee Breakdown</h3>
                <button
                  type="button"
                  onClick={() => setFees((prev) => [...prev, { applicant_category: "", fee_display_text: "", exemption_note: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a8a] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Fee Row
                </button>
              </div>
              {fees.map((fee, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                  <input type="text" placeholder="Category (e.g. UR / OBC)" value={fee.applicant_category} onChange={(e) => { const next = [...fees]; next[idx].applicant_category = e.target.value; setFees(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Fee (e.g. Rs. 100)" value={fee.fee_display_text} onChange={(e) => { const next = [...fees]; next[idx].fee_display_text = e.target.value; setFees(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Exemption note" value={fee.exemption_note} onChange={(e) => { const next = [...fees]; next[idx].exemption_note = e.target.value; setFees(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <button type="button" onClick={() => setFees((prev) => prev.filter((_, i) => i !== idx))} className="text-red-600 text-xs flex items-center gap-1 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 4: Eligibility &amp; Qualifications</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Matching Qualifications (Multi-select)</label>
              <div className="flex flex-wrap gap-2">
                {taxonomies.qualifications.map((q) => {
                  const active = qualificationIds.includes(q.id);
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => toggleQual(q.id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border cursor-pointer ${
                        active ? "bg-[#1e3a8a] text-white border-[#1e3a8a]" : "bg-white text-slate-700 border-slate-300"
                      }`}
                    >
                      {q.name}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Qualification Summary</label>
                <input type="text" value={form.qualification_summary} onChange={(e) => setField("qualification_summary", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Experience Requirement</label>
                <input type="text" value={form.required_experience} onChange={(e) => setField("required_experience", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Age Limit Summary</label>
                <input type="text" value={form.age_limit_summary} onChange={(e) => setField("age_limit_summary", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Age Relaxation Notes</label>
                <input type="text" value={form.age_relaxation_summary} onChange={(e) => setField("age_relaxation_summary", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Detailed Post-Wise Eligibility (Official vs Simplified)</h3>
                <button
                  type="button"
                  onClick={() => setEligibility((prev) => [...prev, { post_name: "", educational_qualification: "", official_wording: "", simplified_explanation: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a8a] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Eligibility Row
                </button>
              </div>
              {eligibility.map((el, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                  <input type="text" placeholder="Post Name" value={el.post_name} onChange={(e) => { const next = [...eligibility]; next[idx].post_name = e.target.value; setEligibility(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Qualification" value={el.educational_qualification} onChange={(e) => { const next = [...eligibility]; next[idx].educational_qualification = e.target.value; setEligibility(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Official wording" value={el.official_wording} onChange={(e) => { const next = [...eligibility]; next[idx].official_wording = e.target.value; setEligibility(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Simplified explanation" value={el.simplified_explanation} onChange={(e) => { const next = [...eligibility]; next[idx].simplified_explanation = e.target.value; setEligibility(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <button type="button" onClick={() => setEligibility((prev) => prev.filter((_, i) => i !== idx))} className="text-red-600 text-xs flex items-center gap-1 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 5: Important Dates &amp; Lifecycle Status</h2>
            <p className="text-xs text-slate-500">Leave unannounced dates blank — never invent missing dates.</p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Notification Release Date</label>
                <input type="date" value={form.notification_release_date} onChange={(e) => setField("notification_release_date", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Application Opening Date</label>
                <input type="date" value={form.application_opening_date} onChange={(e) => setField("application_opening_date", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Application Closing Date</label>
                <input type="date" value={form.application_closing_date} onChange={(e) => setField("application_closing_date", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Examination Date</label>
                <input type="date" value={form.exam_date} onChange={(e) => setField("exam_date", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lifecycle Status</label>
                <select value={form.lifecycle_status} onChange={(e) => setField("lifecycle_status", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="application_upcoming">Application Upcoming</option>
                  <option value="application_open">Application Open</option>
                  <option value="application_closed">Application Closed</option>
                  <option value="exam_scheduled">Exam Scheduled</option>
                  <option value="admit_card_released">Admit Card Released</option>
                  <option value="result_published">Result Published</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Override Reason (if manually overriding)</label>
                <input type="text" value={form.lifecycle_override_reason} onChange={(e) => setField("lifecycle_override_reason", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Detailed Schedule Table Rows</h3>
                <button
                  type="button"
                  onClick={() => setDates((prev) => [...prev, { event_type: "other", event_label: "", exact_date: "", date_precision: "tba", display_text: "To be announced" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a8a] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Date Row
                </button>
              </div>
              {dates.map((d, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                  <select value={d.event_type} onChange={(e) => { const next = [...dates]; next[idx].event_type = e.target.value; setDates(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white">
                    <option value="notification_release">Notification Release</option>
                    <option value="application_opening">Application Opening</option>
                    <option value="application_closing">Application Closing</option>
                    <option value="fee_payment_deadline">Fee Payment</option>
                    <option value="correction_window">Correction Window</option>
                    <option value="admit_card">Admit Card</option>
                    <option value="examination">Examination</option>
                    <option value="result">Result</option>
                    <option value="other">Other</option>
                  </select>
                  <input type="text" placeholder="Label" value={d.event_label} onChange={(e) => { const next = [...dates]; next[idx].event_label = e.target.value; setDates(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="date" value={d.exact_date} onChange={(e) => { const next = [...dates]; next[idx].exact_date = e.target.value; setDates(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Display text" value={d.display_text} onChange={(e) => { const next = [...dates]; next[idx].display_text = e.target.value; setDates(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <button type="button" onClick={() => setDates((prev) => prev.filter((_, i) => i !== idx))} className="text-red-600 text-xs flex items-center gap-1 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 6: Vacancy Details</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Total Vacancies (numeric)</label>
                <input type="number" min={0} value={form.total_vacancies} onChange={(e) => setField("total_vacancies", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vacancy Display Label (if not specified)</label>
                <input type="text" value={form.vacancy_display_text} onChange={(e) => setField("vacancy_display_text", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="e.g., Not specified / Refer official PDF" />
              </div>
            </div>
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Post &amp; Category-wise Breakdown</h3>
                <button
                  type="button"
                  onClick={() => setVacancies((prev) => [...prev, { post_name: "", category_name: "Total", vacancy_count: "", pay_level: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a8a] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Vacancy Row
                </button>
              </div>
              {vacancies.map((v, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                  <input type="text" placeholder="Post Name" value={v.post_name} onChange={(e) => { const next = [...vacancies]; next[idx].post_name = e.target.value; setVacancies(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Category (UR/OBC/SC/ST)" value={v.category_name} onChange={(e) => { const next = [...vacancies]; next[idx].category_name = e.target.value; setVacancies(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="number" placeholder="Count" value={v.vacancy_count} onChange={(e) => { const next = [...vacancies]; next[idx].vacancy_count = e.target.value; setVacancies(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Pay Level" value={v.pay_level} onChange={(e) => { const next = [...vacancies]; next[idx].pay_level = e.target.value; setVacancies(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <button type="button" onClick={() => setVacancies((prev) => prev.filter((_, i) => i !== idx))} className="text-red-600 text-xs flex items-center gap-1 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 6 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 7: Selection Process &amp; How to Apply</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Exam Stages Summary</label>
              <input type="text" value={form.exam_stages_summary} onChange={(e) => setField("exam_stages_summary", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" placeholder="e.g., Tier I CBT, Tier II CBT, Document Verification" />
            </div>
            <RichTextEditor label="Selection Process & Exam Pattern" value={form.selection_process_html} onChange={(v) => setField("selection_process_html", v)} rows={6} />
            <RichTextEditor label="How to Apply (Step-by-step)" value={form.how_to_apply_html} onChange={(v) => setField("how_to_apply_html", v)} rows={6} />
            <RichTextEditor label="Required Documents" value={form.required_documents_html} onChange={(v) => setField("required_documents_html", v)} rows={4} />
          </div>
        )}

        {step === 7 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 8: Official Sources &amp; Verification</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Source Organisation Name</label>
                <input type="text" value={form.source_organisation_name} onChange={(e) => setField("source_organisation_name", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Official Source Directory Link</label>
                <select value={form.official_source_id} onChange={(e) => setField("official_source_id", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                  <option value="">— Select Official Source —</option>
                  {taxonomies.officialSources.map((src) => (
                    <option key={src.id} value={src.id}>{src.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Official Recruitment Page URL</label>
                <input type="url" value={form.official_recruitment_url} onChange={(e) => setField("official_recruitment_url", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Official Notification PDF URL</label>
                <input type="url" value={form.official_notification_pdf_url} onChange={(e) => setField("official_notification_pdf_url", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Official Application Portal URL</label>
                <input type="url" value={form.official_application_url} onChange={(e) => setField("official_application_url", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Official Corrigendum URL</label>
                <input type="url" value={form.official_corrigendum_url} onChange={(e) => setField("official_corrigendum_url", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Official Result URL</label>
                <input type="url" value={form.official_result_url} onChange={(e) => setField("official_result_url", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Source Publication Date</label>
                <input type="date" value={form.source_publication_date} onChange={(e) => setField("source_publication_date", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-800">Attached Official Documents (with Language Labels)</h3>
                <button
                  type="button"
                  onClick={() => setDocuments((prev) => [...prev, { document_type: "official_pdf", title: "", language_label: "English", external_url: "" }])}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1e3a8a] hover:underline cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Document
                </button>
              </div>
              {documents.map((doc, idx) => (
                <div key={idx} className="grid grid-cols-1 md:grid-cols-5 gap-2 items-center">
                  <select value={doc.document_type} onChange={(e) => { const next = [...documents]; next[idx].document_type = e.target.value; setDocuments(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white">
                    <option value="official_pdf">Official Notification PDF</option>
                    <option value="corrigendum">Corrigendum</option>
                    <option value="syllabus_pdf">Syllabus PDF</option>
                    <option value="application_instructions">Application Instructions</option>
                    <option value="answer_key">Answer Key</option>
                    <option value="result">Result</option>
                    <option value="other">Other</option>
                  </select>
                  <input type="text" placeholder="Document Title" value={doc.title} onChange={(e) => { const next = [...documents]; next[idx].title = e.target.value; setDocuments(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="text" placeholder="Language (e.g. Malayalam)" value={doc.language_label} onChange={(e) => { const next = [...documents]; next[idx].language_label = e.target.value; setDocuments(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <input type="url" placeholder="https://..." value={doc.external_url} onChange={(e) => { const next = [...documents]; next[idx].external_url = e.target.value; setDocuments(next); }} className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm" />
                  <button type="button" onClick={() => setDocuments((prev) => prev.filter((_, i) => i !== idx))} className="text-red-600 text-xs flex items-center gap-1 cursor-pointer"><Trash2 className="h-3.5 w-3.5" /> Remove</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 8 && (
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900">Step 9: Linked Permanent Exam</h2>
            <p className="text-sm text-slate-500">Connect this recruitment cycle to a permanent examination profile so its syllabus, PYQs, and study materials link automatically.</p>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Permanent Examination</label>
              <select value={linkedExamId} onChange={(e) => setLinkedExamId(e.target.value)} className="w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white">
                <option value="">— No Linked Exam —</option>
                {taxonomies.exams.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.title ?? ex.name}</option>
                ))}
              </select>
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700 pt-2">
              <input type="checkbox" checked={form.is_featured} onChange={(e) => setField("is_featured", e.target.checked)} />
              Feature this notification on homepage &amp; top listings
            </label>
          </div>
        )}

        {step === 9 && (
          <SeoFieldsPanel
            title={form.title}
            slug={form.slug}
            basePath="/notifications"
            seoTitle={form.seo_title}
            metaDescription={form.meta_description}
            canonicalUrl={form.canonical_url}
            robotsDirective={form.robots_directive}
            onChange={(field, val) => setField(field, val)}
          />
        )}

        {step === 10 && (
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-slate-900">Step 11: Preview, Update Log &amp; Publish</h2>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5 space-y-2 text-sm">
              <div><strong>Title:</strong> {form.title || "Untitled"}</div>
              <div><strong>Slug:</strong> /notifications/{form.slug || slugify(form.title)}</div>
              <div><strong>Jurisdiction:</strong> {form.jurisdiction_level.toUpperCase()}</div>
              <div><strong>Lifecycle Status:</strong> {form.lifecycle_status}</div>
              <div><strong>Closing Date:</strong> {form.application_closing_date || "To be announced / Not specified"}</div>
              <div><strong>Official URL:</strong> {form.official_recruitment_url || form.official_notification_pdf_url || "Missing"}</div>
            </div>

            {mode === "edit" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Public Update / Correction Note (optional — logged to Notification Update History)
                </label>
                <input
                  type="text"
                  value={form.update_reason}
                  onChange={(e) => setField("update_reason", e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                  placeholder="e.g., Application closing date extended per official corrigendum dated..."
                />
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <button
                type="button"
                disabled={saving}
                onClick={() => saveNotification("draft")}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <Save className="h-4 w-4" /> Save as Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveNotification("under_review")}
                className="inline-flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-medium text-amber-800 hover:bg-amber-100 cursor-pointer"
              >
                Submit for Review
              </button>
              {canPublish && (
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveNotification("published")}
                  className="inline-flex items-center gap-2 rounded-lg bg-[#059669] hover:bg-[#047857] px-5 py-2.5 text-sm font-semibold text-white cursor-pointer"
                >
                  <CheckCircle2 className="h-4 w-4" /> Publish Notification
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={() => saveNotification()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#1e3a8a] text-[#1e3a8a] bg-white px-4 py-2 text-sm font-medium hover:bg-blue-50 cursor-pointer"
          >
            <Save className="h-4 w-4" /> {saving ? "Saving..." : "Save Progress"}
          </button>

          {step < STEPS.length - 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-4 py-2 text-sm font-medium cursor-pointer"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

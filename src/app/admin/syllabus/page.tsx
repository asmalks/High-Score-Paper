import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export const dynamic = "force-dynamic";

export default async function AdminSyllabusPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();
  const supabase = await createSupabaseServerClient();

  const [syllabiRes, subjectsRes, unitsRes, topicsRes] = supabase
    ? await Promise.all([
        supabase.from("syllabuses").select("id, title").order("title"),
        supabase.from("syllabus_subjects").select("id, title").order("title"),
        supabase.from("syllabus_units").select("id, title").order("title"),
        supabase.from("syllabus_topics").select("id, title").order("title"),
      ])
    : [
        { data: getPreviewDb().syllabuses.map((s) => ({ id: String(s.id), title: String(s.title) })) },
        { data: getPreviewDb().syllabus_subjects.map((s) => ({ id: String(s.id), title: String(s.title) })) },
        { data: getPreviewDb().syllabus_units.map((u) => ({ id: String(u.id), title: String(u.title) })) },
        { data: getPreviewDb().syllabus_topics.map((t) => ({ id: String(t.id), title: String(t.title) })) },
      ];

  const syllabiOpts = (syllabiRes.data ?? []).map((s) => ({ value: s.id, label: s.title }));
  const subjectOpts = (subjectsRes.data ?? []).map((s) => ({ value: s.id, label: s.title }));
  const unitOpts = (unitsRes.data ?? []).map((u) => ({ value: u.id, label: u.title }));
  const topicOpts = (topicsRes.data ?? []).map((t) => ({ value: t.id, label: t.title }));

  return (
    <AdminShell admin={admin}>
      <div className="space-y-12">
        <GenericCrudManager
          entityKey="syllabuses"
          title="1. Exam Syllabuses (Versioned)"
          subtitle="Connect official syllabus PDFs and structured syllabus versions to permanent examinations."
          displayColumns={[
            { key: "title", label: "Syllabus Title" },
            { key: "version_label", label: "Version" },
            { key: "is_current", label: "Current" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            {
              key: "exam_id",
              label: "Exam",
              type: "select",
              required: true,
              options: tax.exams.map((e) => ({ value: e.id, label: e.name })),
            },
            { key: "title", label: "Syllabus Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "version_label", label: "Version Label (e.g., 2026 Revised)", type: "text" },
            { key: "official_syllabus_reference", label: "Official Syllabus Reference", type: "text" },
            { key: "official_pdf_url", label: "Official Syllabus PDF URL", type: "url" },
            { key: "overview_html", label: "Syllabus Overview", type: "richtext" },
            { key: "editorial_disclaimer", label: "Editorial Breakdown Disclaimer", type: "textarea" },
            { key: "is_current", label: "Is Current Syllabus Version", type: "checkbox" },
            {
              key: "publication_status",
              label: "Publication Status",
              type: "select",
              options: [
                { value: "draft", label: "Draft" },
                { value: "published", label: "Published" },
                { value: "archived", label: "Archived" },
              ],
            },
          ]}
        />

        <GenericCrudManager
          entityKey="syllabus_subjects"
          title="2. Syllabus Subjects"
          subtitle="Subjects inside each syllabus (e.g. Quantitative Aptitude, Indian Polity)."
          displayColumns={[
            { key: "title", label: "Subject" },
            { key: "slug", label: "Slug" },
            { key: "sort_order", label: "Order" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            { key: "syllabus_id", label: "Syllabus", type: "select", required: true, options: syllabiOpts },
            { key: "title", label: "Subject Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "description", label: "Subject Description", type: "textarea" },
            { key: "official_reference", label: "Official Reference", type: "text" },
            { key: "sort_order", label: "Sort Order", type: "number" },
            {
              key: "publication_status",
              label: "Status",
              type: "select",
              options: [
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
                { value: "archived", label: "Archived" },
              ],
            },
          ]}
        />

        <GenericCrudManager
          entityKey="syllabus_units"
          title="3. Syllabus Units"
          subtitle="Optional grouping units inside a subject."
          displayColumns={[
            { key: "title", label: "Unit" },
            { key: "slug", label: "Slug" },
            { key: "sort_order", label: "Order" },
          ]}
          fields={[
            { key: "subject_id", label: "Subject", type: "select", required: true, options: subjectOpts },
            { key: "title", label: "Unit Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "description", label: "Description", type: "textarea" },
            { key: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />

        <GenericCrudManager
          entityKey="syllabus_topics"
          title="4. Syllabus Topics (Dedicated Educational Pages)"
          subtitle="Each topic generates a rich educational page with concepts, formulas, question types, and linked PYQs."
          displayColumns={[
            { key: "title", label: "Topic" },
            { key: "slug", label: "Slug" },
            { key: "difficulty_level", label: "Difficulty" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            { key: "subject_id", label: "Subject", type: "select", required: true, options: subjectOpts },
            { key: "unit_id", label: "Unit (optional)", type: "select", options: [{ value: "", label: "— None —" }, ...unitOpts] },
            { key: "title", label: "Topic Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "official_syllabus_reference", label: "Official Syllabus Reference", type: "text" },
            { key: "introduction_html", label: "Topic Introduction", type: "richtext" },
            { key: "what_to_learn_html", label: "What to Learn", type: "richtext" },
            { key: "detailed_concepts_html", label: "Detailed Concepts", type: "richtext" },
            { key: "important_formulas_facts_html", label: "Important Formulas & Facts", type: "richtext" },
            { key: "common_question_types_html", label: "Common Question Types", type: "richtext" },
            {
              key: "difficulty_level",
              label: "Editorial Difficulty Level",
              type: "select",
              options: [
                { value: "", label: "— Not assessed —" },
                { value: "foundational", label: "Foundational" },
                { value: "moderate", label: "Moderate" },
                { value: "advanced", label: "Advanced" },
              ],
            },
            { key: "historical_frequency_note", label: "Historical Question Frequency Note", type: "text" },
            { key: "sort_order", label: "Sort Order", type: "number" },
            {
              key: "publication_status",
              label: "Status",
              type: "select",
              options: [
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
                { value: "under_review", label: "Under Review" },
                { value: "archived", label: "Archived" },
              ],
            },
          ]}
        />

        <GenericCrudManager
          entityKey="syllabus_subtopics"
          title="5. Syllabus Subtopics"
          subtitle="Granular subtopics listed under each syllabus topic."
          displayColumns={[
            { key: "title", label: "Subtopic" },
            { key: "slug", label: "Slug" },
            { key: "sort_order", label: "Order" },
          ]}
          fields={[
            { key: "topic_id", label: "Topic", type: "select", required: true, options: topicOpts },
            { key: "title", label: "Subtopic Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "summary", label: "Summary", type: "textarea" },
            { key: "sort_order", label: "Sort Order", type: "number" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

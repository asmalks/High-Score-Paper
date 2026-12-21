import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminExamsPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="exams"
          title="Examinations Directory"
          subtitle="Permanent examination profiles connected to recruitment cycles, syllabuses, and PYQs."
          displayColumns={[
            { key: "title", label: "Exam Title" },
            { key: "short_name", label: "Short Name" },
            { key: "jurisdiction_level", label: "Level" },
            { key: "publication_status", label: "Status" },
            { key: "is_popular", label: "Popular" },
          ]}
          fields={[
            { key: "title", label: "Exam Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "short_name", label: "Short Name", type: "text" },
            {
              key: "exam_category_id",
              label: "Exam Category",
              type: "select",
              options: [{ value: "", label: "— Select Category —" }, ...tax.examCategories.map((c) => ({ value: c.id, label: c.name }))],
            },
            {
              key: "organisation_id",
              label: "Conducting Organisation",
              type: "select",
              options: [{ value: "", label: "— Select Organisation —" }, ...tax.organisations.map((o) => ({ value: o.id, label: o.name }))],
            },
            {
              key: "jurisdiction_level",
              label: "Level",
              type: "select",
              options: [
                { value: "central", label: "Central" },
                { value: "state", label: "State" },
                { value: "ut", label: "Union Territory" },
              ],
            },
            {
              key: "state_id",
              label: "State (if State exam)",
              type: "select",
              options: [{ value: "", label: "— None —" }, ...tax.states.map((s) => ({ value: s.id, label: s.name }))],
            },
            { key: "qualification_summary", label: "Qualification Summary", type: "text" },
            { key: "age_criteria_summary", label: "Age Criteria Summary", type: "text" },
            { key: "attempts_summary", label: "Attempts (e.g. General: 6 · OBC: 9)", type: "text" },
            { key: "frequency_summary", label: "How often it is held", type: "text" },
            { key: "posts_summary", label: "Posts it leads to", type: "text" },
            { key: "salary_summary", label: "Salary / pay level", type: "text" },
            { key: "official_website", label: "Official Website URL", type: "url" },
            { key: "mock_tests_url", label: "Mock tests link (optional)", type: "url" },
            { key: "introduction_html", label: "Exam Introduction", type: "richtext" },
            { key: "overview_html", label: "Exam Overview", type: "richtext" },
            { key: "selection_procedure_html", label: "How selection works", type: "richtext" },
            { key: "optional_subjects_html", label: "Optional subjects (if the exam has them)", type: "richtext" },
            { key: "preparation_strategy_html", label: "Preparation plan / timetable", type: "richtext" },
            { key: "recommended_books_html", label: "Recommended Books & Resources", type: "richtext" },
            { key: "has_interview", label: "This exam has an interview stage", type: "checkbox" },
            { key: "interview_html", label: "Interview preparation guide", type: "richtext" },
            { key: "cutoffs_html", label: "Previous cut-offs", type: "richtext" },
            {
              key: "publication_status",
              label: "Publication Status",
              type: "select",
              options: [
                { value: "draft", label: "Draft" },
                { value: "under_review", label: "Under Review" },
                { value: "published", label: "Published" },
                { value: "archived", label: "Archived" },
              ],
            },
            { key: "is_popular", label: "Show in Popular Examinations", type: "checkbox" },
            { key: "seo_title", label: "SEO Title", type: "text" },
            { key: "meta_description", label: "Meta Description", type: "textarea" },
          ]}
        />

        <GenericCrudManager
          entityKey="exam_stages"
          title="Exam Stages"
          subtitle="Define stages (e.g. Prelims, Mains, Tier I, Tier II, Interview) per exam."
          displayColumns={[
            { key: "name", label: "Stage Name" },
            { key: "slug", label: "Slug" },
            { key: "stage_order", label: "Order" },
          ]}
          fields={[
            {
              key: "exam_id",
              label: "Exam",
              type: "select",
              required: true,
              options: tax.exams.map((e) => ({ value: e.id, label: e.name })),
            },
            { key: "name", label: "Stage Name (e.g. Tier I)", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "stage_order", label: "Stage Order", type: "number" },
            { key: "description", label: "Description", type: "textarea" },
          ]}
        />

        <GenericCrudManager
          entityKey="exam_patterns"
          title="Exam Patterns"
          subtitle="Structured paper-wise marks, questions, duration, and negative marking details."
          displayColumns={[
            { key: "paper_name", label: "Paper Name" },
            { key: "total_questions", label: "Questions" },
            { key: "total_marks", label: "Marks" },
            { key: "duration_minutes", label: "Minutes" },
          ]}
          fields={[
            {
              key: "exam_id",
              label: "Exam",
              type: "select",
              required: true,
              options: tax.exams.map((e) => ({ value: e.id, label: e.name })),
            },
            { key: "paper_name", label: "Paper Name", type: "text", required: true },
            { key: "subjects_summary", label: "Subjects Covered", type: "textarea" },
            { key: "total_questions", label: "Total Questions", type: "number" },
            { key: "total_marks", label: "Total Marks", type: "number" },
            { key: "duration_minutes", label: "Duration (Minutes)", type: "number" },
            { key: "negative_marking_note", label: "Negative Marking Note", type: "text" },
            { key: "exam_mode", label: "Exam Mode (CBT / OMR / Descriptive)", type: "text" },
          ]}
        />

        <GenericCrudManager
          entityKey="exam_eligibility"
          title="Exam Eligibility Criteria"
          subtitle="Maintain official eligibility wording alongside simplified candidate explanations."
          displayColumns={[
            { key: "criterion_title", label: "Criterion" },
            { key: "min_age", label: "Min Age" },
            { key: "max_age", label: "Max Age" },
          ]}
          fields={[
            {
              key: "exam_id",
              label: "Exam",
              type: "select",
              required: true,
              options: tax.exams.map((e) => ({ value: e.id, label: e.name })),
            },
            { key: "criterion_title", label: "Criterion Title", type: "text", required: true },
            { key: "official_wording", label: "Official Wording", type: "textarea" },
            { key: "simplified_explanation", label: "Simplified Explanation", type: "textarea", required: true },
            { key: "min_age", label: "Minimum Age", type: "number" },
            { key: "max_age", label: "Maximum Age", type: "number" },
            { key: "age_relaxation_note", label: "Age Relaxation Note", type: "text" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

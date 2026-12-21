import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminInterviewPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();
  const examOptions = [{ value: "", label: "— None —" }, ...tax.exams.map((e) => ({ value: e.id, label: e.title }))];

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="interview_experiences"
          title="Interview Experiences"
          subtitle="Sent in by candidates. Read each one, remove names, phone numbers and anything about board members' personal lives, then set it to Published. The contact field is never shown on the site."
          displayColumns={[
            { key: "exam_name", label: "Exam" },
            { key: "interview_year", label: "Year" },
            { key: "status", label: "Status" },
            { key: "created_at", label: "Sent" },
          ]}
          fields={[
            {
              key: "status",
              label: "Status",
              type: "select",
              options: [
                { value: "pending", label: "Waiting for review" },
                { value: "published", label: "Published" },
                { value: "rejected", label: "Rejected" },
              ],
            },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "exam_id", label: "Exam profile", type: "select", options: examOptions },
            { key: "exam_name", label: "Exam name", type: "text", required: true },
            { key: "post_name", label: "Post", type: "text" },
            { key: "interview_year", label: "Year", type: "number" },
            { key: "board_name", label: "Board", type: "text" },
            { key: "duration_minutes", label: "Duration (minutes)", type: "number" },
            {
              key: "outcome",
              label: "Result",
              type: "select",
              options: [
                { value: "not_shared", label: "Not shared" },
                { value: "selected", label: "Selected" },
                { value: "not_selected", label: "Not selected" },
                { value: "awaiting", label: "Awaiting" },
              ],
            },
            { key: "questions_text", label: "Questions (one per line)", type: "textarea", required: true },
            { key: "experience_text", label: "How it went", type: "textarea" },
            { key: "tips_text", label: "Tips", type: "textarea" },
            { key: "display_name", label: "Name shown (empty = “a candidate”)", type: "text" },
            { key: "contact", label: "Contact (private, editors only)", type: "text" },
            { key: "editor_note", label: "Editor note (private)", type: "textarea" },
          ]}
        />

        <GenericCrudManager
          entityKey="interview_guides"
          title="Interview Guides"
          subtitle="Preparation guides: application form (DAF) prep, common questions, dress and conduct, how marks are given. Exam-specific interview details also go in each exam's Interview section."
          displayColumns={[
            { key: "title", label: "Title" },
            { key: "guide_type", label: "Type" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            { key: "title", label: "Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            {
              key: "guide_type",
              label: "Type",
              type: "select",
              options: [
                { value: "preparation", label: "Preparation" },
                { value: "daf", label: "Application form (DAF)" },
                { value: "common_questions", label: "Common questions" },
                { value: "dress_conduct", label: "Dress and conduct" },
                { value: "marking", label: "How marks are given" },
                { value: "other", label: "Other" },
              ],
            },
            { key: "exam_id", label: "Exam (optional)", type: "select", options: examOptions },
            {
              key: "exam_category_id",
              label: "Exam category (optional)",
              type: "select",
              options: [{ value: "", label: "— None —" }, ...tax.examCategories.map((c) => ({ value: c.id, label: c.name }))],
            },
            { key: "summary", label: "Summary", type: "textarea" },
            { key: "body_html", label: "Guide", type: "richtext" },
            { key: "sort_order", label: "Order", type: "number" },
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
            { key: "seo_title", label: "SEO Title", type: "text" },
            { key: "meta_description", label: "Meta Description", type: "textarea" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

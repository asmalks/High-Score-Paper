import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";
import { GK_SUBJECTS } from "@/lib/gk/content";

export const dynamic = "force-dynamic";

const QUIZ_HELP = `Q: Which is the longest river in Kerala?
A) Periyar *
B) Bharathapuzha
C) Pamba
D) Chaliyar
Why: Periyar is about 244 km long.

(Mark the right option with * at the end. Leave a blank line between questions. Five questions is ideal.)`;

export default async function AdminGkPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="gk_notes"
        title="GK Library"
        subtitle="Short revision notes for India, each state and each UT. Keep each note to one topic, about one screen long, and end it with a 5-question quick check."
        displayColumns={[
          { key: "title", label: "Title" },
          { key: "scope", label: "Place" },
          { key: "subject", label: "Subject" },
          { key: "publication_status", label: "Status" },
        ]}
        fields={[
          { key: "title", label: "Title (e.g. Rivers of Kerala)", type: "text", required: true },
          { key: "slug", label: "Slug", type: "slug", required: true },
          {
            key: "scope",
            label: "Which library",
            type: "select",
            options: [
              { value: "india", label: "India GK" },
              { value: "state", label: "State GK" },
              { value: "ut", label: "Union territory GK" },
            ],
          },
          {
            key: "state_id",
            label: "State (for State GK)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.states.map((s) => ({ value: s.id, label: s.name }))],
          },
          {
            key: "ut_id",
            label: "Union territory (for UT GK)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.uts.map((u) => ({ value: u.id, label: u.name }))],
          },
          {
            key: "subject",
            label: "Subject",
            type: "select",
            options: GK_SUBJECTS.map((s) => ({ value: s.key, label: s.label })),
          },
          {
            key: "exam_id",
            label: "Most useful for (optional exam)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.exams.map((e) => ({ value: e.id, label: e.title }))],
          },
          { key: "summary", label: "One-line summary (shown in lists and search)", type: "textarea" },
          { key: "body_html", label: "Note (short points, tables, key facts)", type: "richtext" },
          { key: "most_asked_html", label: "Most asked in previous papers", type: "richtext" },
          { key: "quiz_text", label: `Quick check. Paste in this format:\n${QUIZ_HELP}`, type: "textarea" },
          { key: "pdf_url", label: "PDF link (optional; otherwise readers can print the page)", type: "url" },
          { key: "source_note", label: "Sources (e.g. Kerala Government website, Economic Review 2025)", type: "text" },
          { key: "sort_order", label: "Order within its subject", type: "number" },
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
    </AdminShell>
  );
}

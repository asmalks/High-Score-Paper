import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export const dynamic = "force-dynamic";

export default async function AdminPreviousPapersPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();
  const supabase = await createSupabaseServerClient();

  const [papersRes, mediaRes] = supabase
    ? await Promise.all([
        supabase.from("question_papers").select("id, title").order("exam_year", { ascending: false }),
        supabase.from("media_assets").select("id, file_name").eq("bucket", "public-resources").order("created_at", { ascending: false }),
      ])
    : [
        { data: getPreviewDb().question_papers.map((p) => ({ id: String(p.id), title: String(p.title) })) },
        { data: getPreviewDb().media_assets.map((m) => ({ id: String(m.id), file_name: String(m.file_name) })) },
      ];

  const paperOpts = (papersRes.data ?? []).map((p) => ({ value: p.id, label: p.title }));
  const pdfOpts = (mediaRes.data ?? []).map((m) => ({ value: m.id, label: m.file_name }));

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="question_papers"
          title="Previous-Year Question Papers (PYQs)"
          subtitle="Organize authentic question papers by exam, year, stage, language, and official source."
          displayColumns={[
            { key: "title", label: "Paper Title" },
            { key: "exam_year", label: "Year" },
            { key: "paper_type", label: "Type" },
            { key: "language_label", label: "Language" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            { key: "title", label: "Paper Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            {
              key: "exam_id",
              label: "Exam",
              type: "select",
              options: [{ value: "", label: "— Select Exam —" }, ...tax.exams.map((e) => ({ value: e.id, label: e.name }))],
            },
            { key: "exam_year", label: "Year", type: "number", required: true },
            { key: "language_label", label: "Language", type: "text" },
            {
              key: "paper_type",
              label: "Paper Type",
              type: "select",
              options: [
                { value: "Question Paper", label: "Question Paper" },
                { value: "Answer Key", label: "Answer Key" },
                { value: "Solved Paper", label: "Solved Paper" },
                { value: "Paper with Official Key", label: "Paper with Official Key" },
              ],
            },
            { key: "description", label: "Description", type: "textarea" },
            { key: "official_source_url", label: "Official Source URL", type: "url" },
            { key: "copyright_permission_note", label: "Copyright / Distribution Permission", type: "text" },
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
            { key: "seo_title", label: "SEO Title", type: "text" },
            { key: "meta_description", label: "Meta Description", type: "textarea" },
          ]}
        />

        <GenericCrudManager
          entityKey="question_paper_files"
          title="Attached Question Paper PDFs"
          subtitle="Link uploaded PDFs from Media Library or verified external official URLs."
          displayColumns={[
            { key: "file_label", label: "File Label" },
            { key: "external_url", label: "External URL" },
            { key: "is_download_allowed", label: "Downloadable" },
          ]}
          fields={[
            { key: "question_paper_id", label: "Question Paper", type: "select", required: true, options: paperOpts },
            { key: "file_label", label: "File Label (e.g., Shift 1 Official PDF)", type: "text", required: true },
            { key: "media_asset_id", label: "Media Library PDF", type: "select", options: [{ value: "", label: "— None —" }, ...pdfOpts] },
            { key: "external_url", label: "External Official PDF URL", type: "url" },
            { key: "is_download_allowed", label: "Allow Public Download", type: "checkbox" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getPreviewDb } from "@/lib/preview/local-store";

export const dynamic = "force-dynamic";

const RESOURCE_CATEGORIES = [
  "Short notes", "Detailed notes", "Revision notes", "Formula sheets",
  "Important facts", "Topic-wise PDFs", "Subject-wise PDFs", "Exam-wise materials",
  "Important questions", "Vocabulary", "Static GK", "Government schemes",
  "Current affairs PDFs", "Previous-year resources",
];

export default async function AdminStudyMaterialsPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();
  const supabase = await createSupabaseServerClient();
  const { data: pdfAssets } = supabase
    ? await supabase.from("media_assets").select("id, file_name").eq("bucket", "public-resources")
    : { data: getPreviewDb().media_assets.map((m) => ({ id: String(m.id), file_name: String(m.file_name) })) };

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="study_materials"
        title="Study Materials & Resource Library"
        subtitle="Manage free notes, formula sheets, static GK, and downloadable revision PDFs."
        displayColumns={[
          { key: "title", label: "Title" },
          { key: "resource_category", label: "Category" },
          { key: "file_type", label: "Format" },
          { key: "publication_status", label: "Status" },
        ]}
        fields={[
          { key: "title", label: "Resource Title", type: "text", required: true },
          { key: "slug", label: "Slug", type: "slug", required: true },
          {
            key: "resource_category",
            label: "Resource Category",
            type: "select",
            required: true,
            options: RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c })),
          },
          {
            key: "exam_id",
            label: "Related Exam",
            type: "select",
            options: [{ value: "", label: "— General / All Exams —" }, ...tax.exams.map((e) => ({ value: e.id, label: e.name }))],
          },
          { key: "description", label: "Description", type: "textarea", required: true },
          { key: "content_html", label: "Online Readable Notes (HTML)", type: "richtext" },
          {
            key: "media_asset_id",
            label: "Uploaded Resource File",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...(pdfAssets ?? []).map((m) => ({ value: m.id, label: m.file_name }))],
          },
          { key: "external_file_url", label: "External Official Document URL", type: "url" },
          { key: "file_type", label: "File Type (PDF / Web Note)", type: "text" },
          { key: "file_size_label", label: "File Size Label (e.g., 2.4 MB)", type: "text" },
          { key: "source_attribution", label: "Source Attribution", type: "text" },
          {
            key: "publication_status",
            label: "Status",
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
    </AdminShell>
  );
}

import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminCurrentAffairsPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="current_affairs"
          title="Daily Current Affairs & Newspaper Analysis"
          subtitle="Publish original daily exam-relevant summaries, facts, and source attributions."
          displayColumns={[
            { key: "title", label: "Headline" },
            { key: "affairs_date", label: "Date" },
            { key: "entry_type", label: "Type" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            { key: "title", label: "Headline", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "affairs_date", label: "Date", type: "date", required: true },
            {
              key: "category_id",
              label: "Category",
              type: "select",
              options: [{ value: "", label: "— Select Category —" }, ...tax.caCategories.map((c) => ({ value: c.id, label: c.name }))],
            },
            {
              key: "entry_type",
              label: "Entry Type",
              type: "select",
              options: [
                { value: "daily", label: "Daily Current Affairs" },
                { value: "newspaper_analysis", label: "Newspaper Analysis" },
              ],
            },
            { key: "short_explanation", label: "Short Explanation", type: "textarea", required: true },
            { key: "body_html", label: "Detailed Analysis & Relevant Facts", type: "richtext" },
            { key: "exam_relevance", label: "Examination Relevance (e.g., UPSC GS2, SSC)", type: "text" },
            { key: "related_static_gk", label: "Related Static GK", type: "textarea" },
            { key: "source_attribution", label: "Original Source Reference", type: "text" },
            { key: "source_url", label: "Source URL", type: "url" },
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

        <GenericCrudManager
          entityKey="monthly_current_affairs"
          title="Monthly Current Affairs Compilations"
          subtitle="Create permanent monthly archive summaries (e.g., /current-affairs/2026/12)."
          displayColumns={[
            { key: "title", label: "Title" },
            { key: "year", label: "Year" },
            { key: "month", label: "Month" },
            { key: "publication_status", label: "Status" },
          ]}
          fields={[
            { key: "year", label: "Year (e.g., 2026)", type: "number", required: true },
            { key: "month", label: "Month (1-12)", type: "number", required: true },
            { key: "month_slug", label: "Month Slug (e.g., december-2026)", type: "slug", required: true },
            { key: "title", label: "Title", type: "text", required: true },
            { key: "summary_html", label: "Monthly Summary & Topic Sections", type: "richtext" },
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
      </div>
    </AdminShell>
  );
}

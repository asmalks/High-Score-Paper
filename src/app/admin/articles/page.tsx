import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminArticlesPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="articles"
          title="Articles & Preparation Guides"
          subtitle="Create SEO-first strategies, subject-wise guides, and exam analysis."
          displayColumns={[
            { key: "title", label: "Title" },
            { key: "slug", label: "Slug" },
            { key: "publication_status", label: "Status" },
            { key: "is_featured", label: "Featured" },
          ]}
          fields={[
            { key: "title", label: "Article Title", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            {
              key: "article_category_id",
              label: "Category",
              type: "select",
              options: [{ value: "", label: "— Select Category —" }, ...tax.articleCategories.map((c) => ({ value: c.id, label: c.name }))],
            },
            {
              key: "author_id",
              label: "Author",
              type: "select",
              options: [{ value: "", label: "— Editorial Team —" }, ...tax.authors.map((a) => ({ value: a.id, label: a.name }))],
            },
            { key: "excerpt", label: "Short Introduction / Excerpt", type: "textarea", required: true },
            { key: "body_html", label: "Article Body (Headings H2/H3 auto-generate Table of Contents)", type: "richtext" },
            { key: "reading_time_minutes", label: "Reading Time (Minutes)", type: "number" },
            { key: "is_featured", label: "Featured on Homepage", type: "checkbox" },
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
            { key: "canonical_url", label: "Canonical URL", type: "url" },
          ]}
        />

        <GenericCrudManager
          entityKey="authors"
          title="Editorial Authors"
          subtitle="Manage author profiles displayed on educational articles."
          slugSourceKey="name"
          displayColumns={[
            { key: "name", label: "Name" },
            { key: "role_title", label: "Role" },
            { key: "is_active", label: "Active" },
          ]}
          fields={[
            { key: "name", label: "Full Name", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            { key: "role_title", label: "Role Title", type: "text" },
            { key: "bio", label: "Short Bio", type: "textarea" },
            { key: "is_active", label: "Active", type: "checkbox" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

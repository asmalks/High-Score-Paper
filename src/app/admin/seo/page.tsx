import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage() {
  const admin = await requireAdmin("can_manage_seo");

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="cms_pages"
          title="SEO & Editorial Trust Pages"
          subtitle="Manage About Us, Editorial Policy, Correction Policy, Privacy Policy, Terms & Conditions, and Disclaimer."
          displayColumns={[
            { key: "slug", label: "Slug" },
            { key: "title", label: "Title" },
            { key: "seo_title", label: "SEO Title" },
            { key: "robots_directive", label: "Robots" },
          ]}
          fields={[
            { key: "title", label: "Page Title", type: "text", required: true },
            { key: "slug", label: "URL Slug", type: "slug", required: true },
            { key: "summary", label: "Short Summary", type: "textarea" },
            { key: "body_html", label: "Page Body", type: "richtext", required: true },
            { key: "seo_title", label: "SEO Title", type: "text" },
            { key: "meta_description", label: "Meta Description", type: "textarea" },
            { key: "canonical_url", label: "Canonical URL", type: "url" },
            {
              key: "robots_directive",
              label: "Robots Directive",
              type: "select",
              options: [
                { value: "index,follow", label: "index,follow" },
                { value: "noindex,follow", label: "noindex,follow" },
                { value: "noindex,nofollow", label: "noindex,nofollow" },
              ],
            },
            {
              key: "publication_status",
              label: "Status",
              type: "select",
              options: [
                { value: "published", label: "Published" },
                { value: "draft", label: "Draft" },
              ],
            },
          ]}
        />
      </div>
    </AdminShell>
  );
}

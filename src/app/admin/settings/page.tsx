import { requireSuperAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const admin = await requireSuperAdmin();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-10">
        <GenericCrudManager
          entityKey="website_settings"
          title="Website Settings"
          subtitle="Configure branding, appearance colours, global announcement banner, SEO patterns, and analytics IDs."
          allowCreate={false}
          allowDelete={false}
          displayColumns={[
            { key: "site_name", label: "Site Name" },
            { key: "site_tagline", label: "Tagline" },
            { key: "primary_color", label: "Primary Color" },
            { key: "global_banner_enabled", label: "Global Banner" },
          ]}
          fields={[
            { key: "site_name", label: "Website Name", type: "text", required: true },
            { key: "site_tagline", label: "Hero Tagline", type: "text", required: true },
            { key: "site_description", label: "Website Description", type: "textarea" },
            { key: "contact_email", label: "Public Contact Email", type: "text" },
            { key: "contact_phone", label: "Public Contact Phone", type: "text" },
            { key: "contact_address", label: "Office Address", type: "textarea" },
            { key: "primary_color", label: "Primary Colour Hex", type: "text" },
            { key: "secondary_color", label: "Secondary Colour Hex", type: "text" },
            { key: "global_banner_enabled", label: "Enable Top Announcement Banner", type: "checkbox" },
            { key: "global_banner_text", label: "Announcement Banner Text", type: "text" },
            { key: "global_banner_url", label: "Announcement Banner Link", type: "text" },
            { key: "default_seo_title_pattern", label: "Default SEO Title Pattern", type: "text" },
            { key: "default_meta_description", label: "Default Meta Description", type: "textarea" },
            { key: "ga4_measurement_id", label: "GA4 Measurement ID", type: "text" },
            { key: "gsc_verification_code", label: "Google Search Console Verification Code", type: "text" },
            { key: "email_alerts_enabled", label: "Enable Admin Email Alerts (Requires RESEND_API_KEY)", type: "checkbox" },
          ]}
        />

        <GenericCrudManager
          entityKey="job_categories"
          title="Job Categories Configuration"
          subtitle="Manage central & state recruitment categories shown on homepage and filters."
          slugSourceKey="name"
          displayColumns={[
            { key: "name", label: "Category Name" },
            { key: "slug", label: "Slug" },
            { key: "jurisdiction_scope", label: "Scope" },
            { key: "is_featured", label: "Featured" },
          ]}
          fields={[
            { key: "name", label: "Category Name", type: "text", required: true },
            { key: "slug", label: "Slug", type: "slug", required: true },
            {
              key: "jurisdiction_scope",
              label: "Scope",
              type: "select",
              options: [
                { value: "both", label: "Central & State" },
                { value: "central", label: "Central Only" },
                { value: "state", label: "State Only" },
                { value: "ut", label: "Union Territory" },
              ],
            },
            { key: "description", label: "Description", type: "textarea" },
            { key: "sort_order", label: "Sort Order", type: "number" },
            { key: "is_featured", label: "Featured on Homepage", type: "checkbox" },
            { key: "is_active", label: "Active", type: "checkbox" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

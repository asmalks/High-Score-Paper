import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const admin = await requireAdmin("can_manage_homepage");

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="homepage_sections"
        title="Homepage Sections Manager"
        subtitle="Enable, disable, reorder, and customize headings/CTAs for every public homepage section."
        allowCreate={false}
        allowDelete={false}
        displayColumns={[
          { key: "section_key", label: "Section Key" },
          { key: "title", label: "Heading" },
          { key: "sort_order", label: "Order" },
          { key: "is_enabled", label: "Enabled" },
        ]}
        fields={[
          { key: "title", label: "Section Heading", type: "text", required: true },
          { key: "subtitle", label: "Supporting Text", type: "textarea" },
          { key: "cta_label", label: "CTA Button Label", type: "text" },
          { key: "cta_href", label: "CTA Link Path", type: "text" },
          { key: "sort_order", label: "Sort Order", type: "number" },
          { key: "is_enabled", label: "Visible on Homepage", type: "checkbox" },
        ]}
      />
    </AdminShell>
  );
}

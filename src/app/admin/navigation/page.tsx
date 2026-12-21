import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const admin = await requireAdmin("can_manage_homepage");

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="navigation_items"
        title="Navigation Management"
        subtitle="Footer link groups are managed here. The header's main menu (Govt Jobs, Exams, Previous Papers, Prepare, More) is fixed; a header link added here appears under More, and the /contact link's label renames the Free Guidance button."
        displayColumns={[
          { key: "label", label: "Label" },
          { key: "location", label: "Location" },
          { key: "href", label: "Path / URL" },
          { key: "sort_order", label: "Order" },
          { key: "is_active", label: "Active" },
        ]}
        fields={[
          {
            key: "location",
            label: "Menu Location",
            type: "select",
            required: true,
            options: [
              { value: "header", label: "Header Main Navigation" },
              { value: "footer_primary", label: "Footer Primary Links" },
              { value: "footer_legal", label: "Footer Legal & Policies" },
              { value: "footer_categories", label: "Footer Important Categories" },
            ],
          },
          { key: "label", label: "Menu Label", type: "text", required: true },
          { key: "href", label: "Target Path or URL", type: "text", required: true },
          { key: "is_external", label: "External Link", type: "checkbox" },
          { key: "sort_order", label: "Sort Order", type: "number" },
          { key: "is_active", label: "Active", type: "checkbox" },
        ]}
      />
    </AdminShell>
  );
}

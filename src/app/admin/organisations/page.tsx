import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminOrganisationsPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="organisations"
        title="Organisations"
        subtitle="Manage Central, State, and UT government recruitment organisations."
        slugSourceKey="name"
        displayColumns={[
          { key: "name", label: "Name" },
          { key: "short_name", label: "Short Name" },
          { key: "jurisdiction_level", label: "Level" },
          { key: "official_website", label: "Official Website" },
          { key: "is_active", label: "Active" },
        ]}
        fields={[
          { key: "name", label: "Organisation Name", type: "text", required: true },
          { key: "short_name", label: "Short Name (e.g., UPSC, SSC)", type: "text" },
          { key: "slug", label: "Slug", type: "slug", required: true },
          {
            key: "jurisdiction_level",
            label: "Jurisdiction Level",
            type: "select",
            required: true,
            options: [
              { value: "central", label: "Central Government" },
              { value: "state", label: "State Government" },
              { value: "ut", label: "Union Territory" },
            ],
          },
          {
            key: "state_id",
            label: "State (optional)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.states.map((s) => ({ value: s.id, label: s.name }))],
          },
          { key: "official_website", label: "Official Website URL", type: "url" },
          { key: "description", label: "Description", type: "textarea" },
          { key: "is_active", label: "Active", type: "checkbox" },
        ]}
      />
    </AdminShell>
  );
}

import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminBoardsPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="recruitment_boards"
        title="Recruitment Boards"
        subtitle="Manage commissions and boards (e.g. Kerala PSC, TNPSC, RRB, IBPS, SSC)."
        slugSourceKey="name"
        displayColumns={[
          { key: "name", label: "Board Name" },
          { key: "short_name", label: "Short Name" },
          { key: "jurisdiction_level", label: "Level" },
          { key: "official_website", label: "Website" },
        ]}
        fields={[
          { key: "name", label: "Board Name", type: "text", required: true },
          { key: "short_name", label: "Short Name", type: "text" },
          { key: "slug", label: "Slug", type: "slug", required: true },
          {
            key: "organisation_id",
            label: "Parent Organisation",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.organisations.map((o) => ({ value: o.id, label: o.name }))],
          },
          {
            key: "jurisdiction_level",
            label: "Jurisdiction Level",
            type: "select",
            options: [
              { value: "central", label: "Central" },
              { value: "state", label: "State" },
              { value: "ut", label: "Union Territory" },
            ],
          },
          {
            key: "state_id",
            label: "State (if applicable)",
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

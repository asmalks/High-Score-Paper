import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function AdminOfficialSourcesPage() {
  const admin = await requireAdmin();
  const tax = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="official_sources"
        title="Official Sources Directory"
        subtitle="Authoritative government portals referenced for manual verification (and future compliant monitoring)."
        displayColumns={[
          { key: "source_name", label: "Source Name" },
          { key: "official_website", label: "Website" },
          { key: "monitoring_method", label: "Method" },
          { key: "source_status", label: "Status" },
        ]}
        fields={[
          { key: "source_name", label: "Official Source Name", type: "text", required: true },
          {
            key: "organisation_id",
            label: "Organisation",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.organisations.map((o) => ({ value: o.id, label: o.name }))],
          },
          {
            key: "recruitment_board_id",
            label: "Recruitment Board",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.boards.map((b) => ({ value: b.id, label: b.name }))],
          },
          {
            key: "state_id",
            label: "State (if State source)",
            type: "select",
            options: [{ value: "", label: "— None —" }, ...tax.states.map((s) => ({ value: s.id, label: s.name }))],
          },
          { key: "official_website", label: "Official Website URL", type: "url", required: true },
          { key: "recruitment_page_url", label: "Recruitment Notices Page URL", type: "url", required: true },
          {
            key: "source_type",
            label: "Source Type",
            type: "select",
            options: [
              { value: "official_portal", label: "Official Portal" },
              { value: "rss", label: "RSS Feed" },
              { value: "api", label: "Official API" },
              { value: "gazette", label: "Official Gazette" },
              { value: "other", label: "Other" },
            ],
          },
          {
            key: "monitoring_method",
            label: "Monitoring Method",
            type: "select",
            options: [
              { value: "manual", label: "Manual Verification (Active MVP)" },
              { value: "rss", label: "RSS (Future)" },
              { value: "official_api", label: "Official API (Future)" },
              { value: "public_feed", label: "Public Data Feed (Future)" },
            ],
          },
          {
            key: "source_status",
            label: "Source Status",
            type: "select",
            options: [
              { value: "active", label: "Active" },
              { value: "paused", label: "Paused" },
              { value: "restricted", label: "Restricted" },
              { value: "deprecated", label: "Deprecated" },
            ],
          },
          { key: "notes", label: "Verification Notes", type: "textarea" },
        ]}
      />
    </AdminShell>
  );
}

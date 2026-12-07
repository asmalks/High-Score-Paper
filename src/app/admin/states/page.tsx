import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminStatesPage() {
  const admin = await requireAdmin();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-12">
        <GenericCrudManager
          entityKey="states"
          title="Indian States (28)"
          subtitle="Manage SEO metadata, PSC names, and descriptions for all 28 State Government job portals."
          allowCreate={false}
          allowDelete={false}
          displayColumns={[
            { key: "name", label: "State" },
            { key: "code", label: "Code" },
            { key: "psc_name", label: "Primary Authority" },
            { key: "is_active", label: "Active" },
          ]}
          fields={[
            { key: "name", label: "State Name", type: "text", required: true },
            { key: "psc_name", label: "Primary PSC / Recruitment Authority", type: "text" },
            { key: "description", label: "Landing Page Introduction", type: "textarea" },
            { key: "seo_title", label: "SEO Title", type: "text" },
            { key: "meta_description", label: "Meta Description", type: "textarea" },
            { key: "is_active", label: "Active", type: "checkbox" },
          ]}
        />

        <GenericCrudManager
          entityKey="union_territories"
          title="Union Territories (8)"
          subtitle="Manage SEO metadata and authorities for all 8 Union Territory job portals."
          allowCreate={false}
          allowDelete={false}
          displayColumns={[
            { key: "name", label: "Union Territory" },
            { key: "code", label: "Code" },
            { key: "authority_name", label: "Primary Authority" },
            { key: "is_active", label: "Active" },
          ]}
          fields={[
            { key: "name", label: "UT Name", type: "text", required: true },
            { key: "authority_name", label: "Primary Authority", type: "text" },
            { key: "description", label: "Landing Page Introduction", type: "textarea" },
            { key: "seo_title", label: "SEO Title", type: "text" },
            { key: "meta_description", label: "Meta Description", type: "textarea" },
            { key: "is_active", label: "Active", type: "checkbox" },
          ]}
        />
      </div>
    </AdminShell>
  );
}

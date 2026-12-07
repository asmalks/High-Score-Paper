import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { GenericCrudManager } from "@/components/admin/GenericCrudManager";

export const dynamic = "force-dynamic";

export default async function AdminRedirectsPage() {
  const admin = await requireAdmin("can_manage_seo");

  return (
    <AdminShell admin={admin}>
      <GenericCrudManager
        entityKey="redirects"
        title="URL Redirect Management"
        subtitle="Manage 301/302 redirects cleanly. Slug updates on published pages automatically register 301 redirects here."
        displayColumns={[
          { key: "source_path", label: "Source Path" },
          { key: "destination_path", label: "Destination Path" },
          { key: "status_code", label: "HTTP Code" },
          { key: "is_active", label: "Active" },
        ]}
        fields={[
          { key: "source_path", label: "Source Path (e.g., /notifications/old-slug)", type: "text", required: true },
          { key: "destination_path", label: "Destination Path (e.g., /notifications/new-slug)", type: "text", required: true },
          {
            key: "status_code",
            label: "Status Code",
            type: "select",
            options: [
              { value: "301", label: "301 Permanent Redirect" },
              { value: "302", label: "302 Temporary Redirect" },
            ],
          },
          { key: "reason", label: "Reason", type: "text" },
          { key: "is_active", label: "Active", type: "checkbox" },
        ]}
      />
    </AdminShell>
  );
}

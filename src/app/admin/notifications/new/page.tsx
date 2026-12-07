import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { NotificationWizard } from "@/components/admin/NotificationWizard";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";

export const dynamic = "force-dynamic";

export default async function NewNotificationPage() {
  const admin = await requireAdmin();
  const taxonomies = await getAdminTaxonomies();

  return (
    <AdminShell admin={admin}>
      <div className="space-y-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Create Notification</h1>
          <p className="text-sm text-slate-500">11-step verified government notification wizard. Drafts can be saved at any stage.</p>
        </div>
        <NotificationWizard
          mode="create"
          canPublish={admin.role === "super_admin" || admin.permissions.can_publish}
          taxonomies={taxonomies}
        />
      </div>
    </AdminShell>
  );
}

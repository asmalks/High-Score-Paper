import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { NotificationsManagerClient } from "@/components/admin/NotificationsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminNotificationsPage() {
  const admin = await requireAdmin();
  return (
    <AdminShell admin={admin}>
      <NotificationsManagerClient />
    </AdminShell>
  );
}

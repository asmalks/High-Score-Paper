import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { LeadsManagerClient } from "@/components/admin/LeadsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminLeadsPage() {
  const admin = await requireAdmin("can_manage_leads");
  return (
    <AdminShell admin={admin}>
      <LeadsManagerClient />
    </AdminShell>
  );
}

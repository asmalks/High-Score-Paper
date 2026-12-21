import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { CorrectionsManagerClient } from "@/components/admin/CorrectionsManagerClient";
import { listCorrectionReports } from "@/lib/data/correction-reports";

export const dynamic = "force-dynamic";

export default async function AdminCorrectionsPage() {
  const admin = await requireAdmin();
  const reports = await listCorrectionReports();
  return (
    <AdminShell admin={admin}>
      <CorrectionsManagerClient initialReports={reports} />
    </AdminShell>
  );
}

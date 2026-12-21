import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { IntakeVerifyClient } from "@/components/admin/intake/IntakeVerifyClient";
import { loadNotificationBundle } from "@/lib/intake/store";
import { requiredChecks } from "@/lib/intake/build";

export const dynamic = "force-dynamic";

export default async function AdminIntakeVerifyPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ new?: string }>;
}) {
  const admin = await requireAdmin();
  const [{ id }, { new: isNew }] = await Promise.all([params, searchParams]);
  const bundle = await loadNotificationBundle(id);
  if (!bundle) notFound();

  return (
    <AdminShell admin={admin}>
      <IntakeVerifyClient
        notification={bundle.notification}
        tables={bundle.tables}
        checks={requiredChecks(bundle.notification, bundle.tables)}
        justCreated={isNew === "1"}
      />
    </AdminShell>
  );
}

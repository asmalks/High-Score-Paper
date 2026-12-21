import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { IntakeUpdateClient } from "@/components/admin/intake/IntakeUpdateClient";
import { loadNotificationBundle } from "@/lib/intake/store";

export const dynamic = "force-dynamic";

export default async function AdminIntakeUpdatePage({ params }: { params: Promise<{ id: string }> }) {
  const admin = await requireAdmin();
  const { id } = await params;
  const bundle = await loadNotificationBundle(id);
  if (!bundle) notFound();
  const n = bundle.notification;

  return (
    <AdminShell admin={admin}>
      <IntakeUpdateClient notification={{ id: n.id, title: n.title, slug: n.slug, publication_status: n.publication_status }} />
    </AdminShell>
  );
}

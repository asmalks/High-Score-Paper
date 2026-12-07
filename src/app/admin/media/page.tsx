import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { MediaLibraryClient } from "@/components/admin/MediaLibraryClient";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const admin = await requireAdmin();
  return (
    <AdminShell admin={admin}>
      <MediaLibraryClient />
    </AdminShell>
  );
}

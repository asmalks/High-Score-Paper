import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { IntakeBoardClient } from "@/components/admin/intake/IntakeBoardClient";
import { getAdminTaxonomies } from "@/lib/admin/taxonomies";
import { getLinkedNotifications, listIntakeCards, listSourcesForChecklist } from "@/lib/intake/store";

export const dynamic = "force-dynamic";

export default async function AdminIntakePage() {
  const admin = await requireAdmin();
  const [cards, sources, tax] = await Promise.all([listIntakeCards(), listSourcesForChecklist(), getAdminTaxonomies()]);
  const linked = await getLinkedNotifications(cards.map((c) => c.notification_id).filter(Boolean).map(String));

  return (
    <AdminShell admin={admin}>
      <IntakeBoardClient
        initialCards={cards}
        initialSources={sources}
        states={tax.states}
        uts={tax.uts}
        categories={tax.jobCategories}
        notifications={linked}
        adminName={admin.fullName || admin.email}
      />
    </AdminShell>
  );
}

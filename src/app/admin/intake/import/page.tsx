import { requireAdmin } from "@/lib/auth/rbac";
import { AdminShell } from "@/components/admin/AdminShell";
import { IntakeImportClient } from "@/components/admin/intake/IntakeImportClient";
import { listIntakeCards } from "@/lib/intake/store";

export const dynamic = "force-dynamic";

export default async function AdminIntakeImportPage({ searchParams }: { searchParams: Promise<{ card?: string }> }) {
  const admin = await requireAdmin();
  const { card } = await searchParams;
  const cardRow = card ? (await listIntakeCards()).find((c) => c.id === card) : undefined;

  return (
    <AdminShell admin={admin}>
      <IntakeImportClient
        cardId={cardRow ? String(cardRow.id) : null}
        cardTitle={cardRow ? String(cardRow.title) : null}
        cardPdf={cardRow?.official_pdf_url ? String(cardRow.official_pdf_url) : null}
      />
    </AdminShell>
  );
}

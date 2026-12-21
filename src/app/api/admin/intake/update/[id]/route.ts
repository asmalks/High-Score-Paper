import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { parseNotificationDraft } from "@/lib/intake/notification-format";
import { buildDraftPayload, diffForUpdate } from "@/lib/intake/build";
import { applySourceUpdate, getIntakeReferences, getOfficialHosts, loadNotificationBundle } from "@/lib/intake/store";
import { canPublishRole, intakeError } from "@/lib/intake/api";
import { revalidateContent } from "@/lib/cache/revalidate";

/**
 * POST { text, apply?: boolean, accepted?: string[], reason?: string, corrigendum_url?: string }
 * Without apply: the old → new comparison. With apply: writes the accepted
 * changes and a public entry in the notification's update history.
 */
export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await assertApiAdmin();
    const { id } = await context.params;
    const body = await req.json();
    const bundle = await loadNotificationBundle(id);
    if (!bundle) throw new Error("NOT_FOUND");

    const [refs, officialHosts] = await Promise.all([getIntakeReferences(), getOfficialHosts()]);
    // A corrigendum reply often omits unchanged required fields; only real format errors matter here.
    const parsed = parseNotificationDraft(String(body.text ?? ""), { officialHosts });
    const formatErrors = parsed.errors.filter((e) => !e.includes(" is missing"));
    const incoming = buildDraftPayload(parsed, refs);
    const changes = formatErrors.length ? [] : diffForUpdate(bundle.notification, bundle.tables, incoming);

    if (!body.apply) {
      return NextResponse.json({ errors: formatErrors, warnings: parsed.warnings, changes });
    }
    if (!canPublishRole(admin) && bundle.notification.publication_status === "published") throw new Error("FORBIDDEN");
    if (formatErrors.length) return NextResponse.json({ error: "Fix the problems listed first.", errors: formatErrors }, { status: 400 });

    const reason = String(body.reason ?? "").trim();
    if (reason.length < 8) {
      return NextResponse.json({ error: "Say what changed and why, e.g. \"Last date extended by corrigendum dated 12 Dec 2026\". Candidates see this." }, { status: 400 });
    }
    const corrigendumUrl = body.corrigendum_url ? String(body.corrigendum_url).trim() : null;
    if (corrigendumUrl && !/^https:\/\//i.test(corrigendumUrl)) {
      return NextResponse.json({ error: "The corrigendum link must start with https://" }, { status: 400 });
    }
    const accepted: string[] = Array.isArray(body.accepted) ? body.accepted.map(String) : [];

    const updated = await applySourceUpdate({ id, incoming, changes, accepted, reason, corrigendumUrl, admin });
    await logAuditEvent({
      admin,
      action: "update",
      entityType: "notification",
      entityId: id,
      summary: `Updated from official source (${accepted.length} change(s)): ${updated.title}`,
      beforeData: bundle.notification,
      afterData: updated,
    });
    revalidateContent("notifications", `/notifications/${updated.slug}`);
    revalidateContent("calendar");
    return NextResponse.json({ item: updated });
  } catch (err) {
    return intakeError(err);
  }
}

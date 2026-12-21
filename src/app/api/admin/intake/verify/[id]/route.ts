import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { loadNotificationBundle, verifyAndPublish } from "@/lib/intake/store";
import { requiredChecks } from "@/lib/intake/build";
import { canPublishRole, intakeError } from "@/lib/intake/api";
import { revalidateContent } from "@/lib/cache/revalidate";

export async function GET(_req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    await assertApiAdmin();
    const { id } = await context.params;
    const bundle = await loadNotificationBundle(id);
    if (!bundle) throw new Error("NOT_FOUND");
    return NextResponse.json({ ...bundle, checks: requiredChecks(bundle.notification, bundle.tables) });
  } catch (err) {
    return intakeError(err);
  }
}

/** POST { ticks: { [checkKey]: true } } — publishes only if every check is ticked and the PDF is present. */
export async function POST(req: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    const admin = await assertApiAdmin();
    if (!canPublishRole(admin)) throw new Error("FORBIDDEN");
    const { id } = await context.params;
    const body = await req.json();
    const ticks: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(body.ticks ?? {})) ticks[k] = v === true;

    const result = await verifyAndPublish(id, ticks, admin);
    if (!result.ok) {
      const { missingPdf, unticked } = result.blockers;
      const error = missingPdf
        ? "Add the official notification PDF link first. Nothing can be checked without it."
        : `Still to check: ${unticked.map((c) => c.label).join(", ")}.`;
      return NextResponse.json({ error, blockers: result.blockers }, { status: 400 });
    }
    const n = result.notification!;
    await logAuditEvent({
      admin,
      action: "publish",
      entityType: "notification",
      entityId: id,
      summary: `Verified against the official PDF and published: ${n.title}`,
    });
    revalidateContent("notifications", `/notifications/${n.slug}`);
    revalidateContent("calendar");
    return NextResponse.json({ item: n });
  } catch (err) {
    return intakeError(err);
  }
}

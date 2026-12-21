import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { parseNotificationDraft } from "@/lib/intake/notification-format";
import { buildDraftPayload } from "@/lib/intake/build";
import { createDraftFromPayload, getDuplicateCandidates, getIntakeReferences, getOfficialHosts } from "@/lib/intake/store";
import { intakeError } from "@/lib/intake/api";
import { revalidateContent } from "@/lib/cache/revalidate";

/**
 * POST { text, create?: boolean, intake_id?: string, allow_duplicate?: boolean }
 * Without create: a preview of what would be saved. With create: saves a draft
 * (never published) and moves the intake card to Drafted.
 */
export async function POST(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    const body = await req.json();
    const text = String(body.text ?? "");
    if (text.length > 60_000) return NextResponse.json({ error: "That's too long for one notification. Paste one reply at a time." }, { status: 400 });

    const [refs, officialHosts] = await Promise.all([getIntakeReferences(), getOfficialHosts()]);
    const parsed = parseNotificationDraft(text, { officialHosts });
    const payload = buildDraftPayload(parsed, refs);
    const duplicates = parsed.errors.length ? [] : await getDuplicateCandidates(payload.notification);

    if (!body.create) {
      return NextResponse.json({ parsed, payload, duplicates });
    }
    if (parsed.errors.length) {
      return NextResponse.json({ error: "Fix the problems listed before creating a draft.", parsed, payload, duplicates }, { status: 400 });
    }
    if (duplicates.length && !body.allow_duplicate) {
      return NextResponse.json(
        { error: "This looks like a notification we already have. Open it instead, or confirm it's a different one.", parsed, payload, duplicates },
        { status: 409 }
      );
    }
    const created = await createDraftFromPayload(payload, admin, body.intake_id ? String(body.intake_id) : null);
    await logAuditEvent({
      admin,
      action: "create",
      entityType: "notification",
      entityId: String(created.id),
      summary: `Draft from AI reply: ${created.title}`,
    });
    revalidateContent("notifications");
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    return intakeError(err);
  }
}

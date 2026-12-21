import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { correctionReviewSchema } from "@/lib/validators/schemas";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb } from "@/lib/preview/local-store";

const UUID = /^[0-9a-f-]{36}$/i;

/** Review a correction report: change its status and leave a note. */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  let admin;
  try {
    admin = await assertApiAdmin();
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  if (!UUID.test(id)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const parsed = correctionReviewSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }
  const { status, admin_note } = parsed.data;
  const resolved = status === "fixed" || status === "rejected";
  const now = new Date().toISOString();
  const patch = {
    status,
    admin_note: admin_note || null,
    resolved_at: resolved ? now : null,
    resolved_by: resolved && UUID.test(admin.id) ? admin.id : null,
    updated_at: now,
  };

  if (!isSupabaseConfigured()) {
    const db = getPreviewDb();
    const row = db.correction_reports.find((r) => r.id === id);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    Object.assign(row, patch);
    persistPreviewDb();
  } else {
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
    const { data, error } = await supabase.from("correction_reports").update(patch).eq("id", id).select("id");
    if (error) return NextResponse.json({ error: "Couldn't save the change." }, { status: 500 });
    if (!data || data.length === 0) return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await logAuditEvent({
    admin,
    action: "review_correction",
    entityType: "correction_reports",
    entityId: id,
    summary: `Marked correction report as ${status}`,
  });

  return NextResponse.json({ ok: true, ...patch });
}

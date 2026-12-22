import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { revalidateContent } from "@/lib/cache/revalidate";
import { addDaysIso, todayInIndia } from "@/lib/notifications/status";

/** How far ahead the "Archiving soon" list looks, and how long "keep" holds a notification. */
const ARCHIVE_LOOKAHEAD_DAYS = 30;
const KEEP_DAYS = 90;

const keepSchema = z.object({ id: z.string().uuid(), action: z.literal("keep") });

function errorResponse(err: unknown) {
  const msg = err instanceof Error ? err.message : "Error";
  return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
}

/** Notifications due to auto-archive soon, and ones auto-archived in the last 30 days (migration 0015). */
export async function GET() {
  try {
    await assertApiAdmin();
    if (!isSupabaseConfigured()) return NextResponse.json({ upcoming: [], recent: [] });

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const today = todayInIndia();
    const columns = "id, title, slug, basis, due_date, result_date, last_event_date, archive_hold_until, archived_at, auto_archived";
    const [upcoming, recent] = await Promise.all([
      supabase
        .from("notification_archive_schedule")
        .select(columns)
        .is("archived_at", null)
        .lte("due_date", addDaysIso(today, ARCHIVE_LOOKAHEAD_DAYS))
        .order("due_date", { ascending: true })
        .limit(100),
      supabase
        .from("notification_archive_schedule")
        .select(columns)
        .eq("auto_archived", true)
        .gte("archived_at", `${addDaysIso(today, -30)}T00:00:00+05:30`)
        .order("archived_at", { ascending: false })
        .limit(100),
    ]);
    if (upcoming.error || recent.error) {
      return NextResponse.json({ error: (upcoming.error ?? recent.error)?.message }, { status: 400 });
    }
    return NextResponse.json({ upcoming: upcoming.data ?? [], recent: recent.data ?? [], keepDays: KEEP_DAYS });
  } catch (err) {
    return errorResponse(err);
  }
}

/** Keep a notification live for KEEP_DAYS more days; brings back one that was auto-archived. */
export async function POST(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    if (!admin.permissions.can_archive && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to change archiving." }, { status: 403 });
    }
    const parsed = keepSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ error: "Invalid request." }, { status: 400 });
    if (!isSupabaseConfigured()) return NextResponse.json({ error: "Not available in preview mode." }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const holdUntil = addDaysIso(todayInIndia(), KEEP_DAYS);
    // Only published notifications that are live or were archived automatically: a manual archive stays as the editor left it.
    const { data, error } = await supabase
      .from("notifications")
      .update({ archive_hold_until: holdUntil, archived_at: null, auto_archived: false, updated_by: admin.id })
      .eq("id", parsed.data.id)
      .eq("publication_status", "published")
      .or("archived_at.is.null,auto_archived.eq.true")
      .select("id, title, slug")
      .maybeSingle();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    if (!data) return NextResponse.json({ error: "Notification not found, or it was archived by hand." }, { status: 404 });

    await logAuditEvent({
      admin,
      action: "archive_hold",
      entityType: "notification",
      entityId: data.id,
      summary: `Kept live until ${holdUntil}: ${data.title}`,
      afterData: { archive_hold_until: holdUntil },
    });
    revalidateContent("notifications", `/notifications/${data.slug}`);
    return NextResponse.json({ ok: true, archive_hold_until: holdUntil });
  } catch (err) {
    return errorResponse(err);
  }
}

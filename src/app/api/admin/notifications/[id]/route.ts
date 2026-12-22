import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, calculateLifecycleStatus, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { notificationSchema } from "@/lib/validators/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { revalidateContent } from "@/lib/cache/revalidate";
import { slugify } from "@/lib/seo/metadata";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";
import { aiDraftGate, publishRequirementError, verificationAfterEdit } from "@/lib/intake/publish-rules";
import { normaliseChildren, replaceChildrenInPreview } from "@/lib/notifications/children";

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await assertApiAdmin();
    const { id } = await context.params;
    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const notification = db.notifications.find((n) => n.id === id);
      if (!notification) return NextResponse.json({ error: "Not found" }, { status: 404 });
      return NextResponse.json({
        notification,
        qualification_ids: db.notification_qualifications.filter((q) => q.notification_id === id).map((q) => q.qualification_id),
        linked_exam_id: db.exam_notifications.find((e) => e.notification_id === id)?.exam_id ?? null,
        vacancies: db.notification_vacancies.filter((v) => v.notification_id === id),
        dates: db.notification_dates.filter((d) => d.notification_id === id),
        fees: db.notification_fees.filter((f) => f.notification_id === id),
        documents: db.notification_documents.filter((d) => d.notification_id === id),
        updates: db.notification_updates.filter((u) => u.notification_id === id),
      });
    }
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const [
      { data: notification, error },
      { data: quals },
      { data: vacancies },
      { data: dates },
      { data: fees },
      { data: documents },
      { data: updates },
      { data: examLinks },
    ] = await Promise.all([
      supabase.from("notifications").select("*").eq("id", id).single(),
      supabase.from("notification_qualifications").select("qualification_id").eq("notification_id", id),
      supabase.from("notification_vacancies").select("*").eq("notification_id", id).order("sort_order"),
      supabase.from("notification_dates").select("*").eq("notification_id", id).order("sort_order"),
      supabase.from("notification_fees").select("*").eq("notification_id", id).order("sort_order"),
      supabase.from("notification_documents").select("*").eq("notification_id", id).order("sort_order"),
      supabase.from("notification_updates").select("*").eq("notification_id", id).order("created_at", { ascending: false }),
      supabase.from("exam_notifications").select("exam_id").eq("notification_id", id),
    ]);

    if (error || !notification) {
      return NextResponse.json({ error: error?.message ?? "Not found" }, { status: 404 });
    }

    return NextResponse.json({
      notification,
      qualification_ids: (quals ?? []).map((q) => q.qualification_id),
      linked_exam_id: examLinks?.[0]?.exam_id ?? null,
      vacancies: vacancies ?? [],
      dates: dates ?? [],
      fees: fees ?? [],
      documents: documents ?? [],
      updates: updates ?? [],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await assertApiAdmin();
    const { id } = await context.params;
    const body = await req.json();

    const parsed = notificationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });
    }

    const input = parsed.data;
    if (input.publication_status === "published" && !admin.permissions.can_publish && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to publish." }, { status: 403 });
    }
    if (input.publication_status === "archived" && !admin.permissions.can_archive && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to archive." }, { status: 403 });
    }
    const publishProblem = input.publication_status === "published" ? publishRequirementError(input) : null;
    if (publishProblem) return NextResponse.json({ error: publishProblem }, { status: 400 });

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const idx = db.notifications.findIndex((n) => n.id === id);
      if (idx === -1) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
      const beforeRow = db.notifications[idx];
      const aiGate = aiDraftGate(beforeRow, input.publication_status);
      if (aiGate) return NextResponse.json({ error: aiGate }, { status: 400 });
      const computedLifecycle = calculateLifecycleStatus({
        openingDate: input.application_opening_date,
        closingDate: input.application_closing_date,
        examDate: input.exam_date,
        manualStatus: input.lifecycle_status,
        overrideReason: input.lifecycle_override_reason,
      });
      const { qualification_ids, linked_exam_id, update_reason, ...dbFields } = input;
      const now = new Date().toISOString();
      const updated = {
        ...beforeRow,
        ...dbFields,
        slug: slugify(input.slug || input.title),
        lifecycle_status: computedLifecycle,
        full_description_html: sanitizeRichHtml(input.full_description_html),
        selection_process_html: sanitizeRichHtml(input.selection_process_html),
        how_to_apply_html: sanitizeRichHtml(input.how_to_apply_html),
        required_documents_html: sanitizeRichHtml(input.required_documents_html),
        published_at: input.publication_status === "published" && !beforeRow.published_at ? now : beforeRow.published_at,
        ...verificationAfterEdit(beforeRow, input),
        updated_at: now,
      };
      db.notifications[idx] = updated;
      db.notification_qualifications = db.notification_qualifications.filter((q) => q.notification_id !== id);
      qualification_ids.forEach((qid) => db.notification_qualifications.push({ notification_id: id, qualification_id: qid }));
      db.exam_notifications = db.exam_notifications.filter((e) => e.notification_id !== id);
      if (linked_exam_id) db.exam_notifications.push({ exam_id: linked_exam_id, notification_id: id, cycle_year: new Date().getFullYear() });
      replaceChildrenInPreview(db as unknown as Record<string, Array<Record<string, unknown>>>, id, normaliseChildren(body), newPreviewUuid);
      if (update_reason && update_reason.trim()) {
        db.notification_updates.unshift({
          id: newPreviewUuid(),
          notification_id: id,
          update_title: "Notification Details Updated",
          reason: update_reason.trim(),
          is_public_correction: true,
          created_at: now,
        });
      }
      persistPreviewDb();
      await logAuditEvent({ admin, action: "update", entityType: "notification", entityId: id, summary: `Updated notification: ${updated.title}` });
      revalidateContent("notifications", `/notifications/${updated.slug}`);
      return NextResponse.json({ item: updated });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data: beforeRow } = await supabase.from("notifications").select("*").eq("id", id).single();
    if (!beforeRow) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
    const aiGate = aiDraftGate(beforeRow, input.publication_status);
    if (aiGate) return NextResponse.json({ error: aiGate }, { status: 400 });

    const computedLifecycle = calculateLifecycleStatus({
      openingDate: input.application_opening_date,
      closingDate: input.application_closing_date,
      examDate: input.exam_date,
      manualStatus: input.lifecycle_status,
      overrideReason: input.lifecycle_override_reason,
    });

    const { qualification_ids, linked_exam_id, update_reason, ...dbFields } = input;
    const nextSlug = slugify(input.slug || input.title);

    const record = {
      ...dbFields,
      slug: nextSlug,
      lifecycle_status: computedLifecycle,
      full_description_html: sanitizeRichHtml(input.full_description_html),
      selection_process_html: sanitizeRichHtml(input.selection_process_html),
      how_to_apply_html: sanitizeRichHtml(input.how_to_apply_html),
      required_documents_html: sanitizeRichHtml(input.required_documents_html),
      published_at:
        input.publication_status === "published" && !beforeRow.published_at
          ? new Date().toISOString()
          : beforeRow.published_at,
      // A plain edit keeps an automatic archive (migration 0015); "Bring back" in Archiving soon un-archives.
      archived_at:
        input.publication_status === "archived"
          ? new Date().toISOString()
          : input.publication_status === "published" && beforeRow.auto_archived === true && beforeRow.archived_at
            ? beforeRow.archived_at
            : null,
      auto_archived: input.publication_status === "published" && beforeRow.auto_archived === true && Boolean(beforeRow.archived_at),
      ...verificationAfterEdit(beforeRow, input),
      updated_by: admin.id,
    };

    // Update history entry (PRD §5.5 & §24.3), written in the same transaction as the change.
    const closingChanged = (beforeRow.application_closing_date ?? null) !== (record.application_closing_date ?? null);
    const vacanciesChanged = (beforeRow.total_vacancies ?? null) !== (record.total_vacancies ?? null);
    const historyEntry =
      update_reason && update_reason.trim()
        ? {
            update_title: "Notification details updated",
            field_changed: closingChanged ? "application_closing_date" : vacanciesChanged ? "total_vacancies" : "general",
            previous_value: closingChanged
              ? String(beforeRow.application_closing_date ?? "N/A")
              : vacanciesChanged
              ? String(beforeRow.total_vacancies ?? "N/A")
              : null,
            new_value: closingChanged
              ? String(record.application_closing_date ?? "N/A")
              : vacanciesChanged
              ? String(record.total_vacancies ?? "N/A")
              : null,
            reason: update_reason.trim(),
            source_url: record.official_corrigendum_url || record.official_recruitment_url || null,
            is_public_correction: true,
            updated_by: admin.id,
          }
        : null;

    // One transaction: the notification, every replaced set of rows and the history entry, or nothing.
    const { error: saveError } = await supabase.rpc("save_notification", {
      p_id: id,
      p_record: record,
      p_children: { ...normaliseChildren(body), qualification_ids, linked_exam_id: linked_exam_id ?? null },
      p_update: historyEntry,
    });
    if (saveError) {
      return NextResponse.json({ error: saveError.message }, { status: 400 });
    }
    const { data: updated } = await supabase.from("notifications").select("*").eq("id", id).single();
    if (!updated) return NextResponse.json({ error: "Saved, but couldn't read it back." }, { status: 500 });

    // Redirect on slug change
    if (beforeRow.slug !== updated.slug && beforeRow.publication_status === "published") {
      const db = createSupabaseServiceClient() ?? supabase;
      await db.from("redirects").upsert(
        {
          source_path: `/notifications/${beforeRow.slug}`,
          destination_path: `/notifications/${updated.slug}`,
          status_code: 301,
          reason: "Notification slug updated",
          is_active: true,
          created_by: admin.id,
        },
        { onConflict: "source_path" }
      );
    }

    await logAuditEvent({
      admin,
      action: "update",
      entityType: "notification",
      entityId: id,
      summary: `Updated notification: ${updated.title}`,
      beforeData: beforeRow,
      afterData: updated,
    });

    revalidateContent("notifications", `/notifications/${updated.slug}`);
    return NextResponse.json({ item: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

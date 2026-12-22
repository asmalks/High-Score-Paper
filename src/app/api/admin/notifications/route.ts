import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, calculateLifecycleStatus, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { notificationSchema } from "@/lib/validators/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { revalidateContent } from "@/lib/cache/revalidate";
import { slugify } from "@/lib/seo/metadata";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";
import { aiDraftGate, publishRequirementError } from "@/lib/intake/publish-rules";
import { normaliseChildren, replaceChildrenInPreview } from "@/lib/notifications/children";

export async function GET() {
  try {
    await assertApiAdmin();
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ items: getPreviewDb().notifications });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data, error } = await supabase
      .from("notifications")
      .select(
        "id, title, slug, advertisement_number, jurisdiction_level, publication_status, lifecycle_status, total_vacancies, application_closing_date, source_organisation_name, published_at, updated_at, archived_at, auto_archived, states(name), union_territories(name), organisations(name)"
      )
      .order("updated_at", { ascending: false });

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ items: data ?? [] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    const body = await req.json();

    // Bulk actions handler (PRD §16.6)
    if (body.action === "bulk_status" && Array.isArray(body.ids)) {
      if (body.publication_status === "published" && !admin.permissions.can_publish && admin.role !== "super_admin") {
        return NextResponse.json({ error: "Permission denied to bulk publish." }, { status: 403 });
      }
      if (body.publication_status === "archived" && !admin.permissions.can_archive && admin.role !== "super_admin") {
        return NextResponse.json({ error: "Permission denied to bulk archive." }, { status: 403 });
      }
      // Bulk publish follows the same rules as publishing one at a time.
      const blocked = (row: Record<string, unknown>) =>
        body.publication_status === "published" &&
        (Boolean(publishRequirementError(row as { short_description?: string; official_notification_pdf_url?: string })) ||
          Boolean(aiDraftGate(row, "published")));

      if (!isSupabaseConfigured()) {
        const db = getPreviewDb();
        let count = 0;
        const skipped: string[] = [];
        db.notifications = db.notifications.map((n) => {
          if (body.ids.includes(n.id) && blocked(n)) {
            skipped.push(String(n.title));
            return n;
          }
          if (body.ids.includes(n.id)) {
            count++;
            return {
              ...n,
              ...(body.publication_status ? { publication_status: body.publication_status } : {}),
              ...(body.lifecycle_status ? { lifecycle_status: body.lifecycle_status } : {}),
              updated_at: new Date().toISOString(),
            };
          }
          return n;
        });
        persistPreviewDb();
        await logAuditEvent({ admin, action: "bulk_update", entityType: "notifications", summary: `Bulk updated ${count} notifications` });
        revalidateContent("notifications");
        return NextResponse.json({ updated: count, skipped });
      }

      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

      const updateFields: Record<string, unknown> = { updated_by: admin.id };
      if (body.publication_status) updateFields.publication_status = body.publication_status;
      if (body.lifecycle_status) updateFields.lifecycle_status = body.lifecycle_status;
      if (body.publication_status === "archived") {
        updateFields.archived_at = new Date().toISOString();
        updateFields.auto_archived = false;
      }

      const { data: targets } = await supabase
        .from("notifications")
        .select("id, title, short_description, official_notification_pdf_url, drafted_with_ai, last_verified_at, publication_status")
        .in("id", body.ids);
      const skipped = (targets ?? []).filter(blocked).map((n) => String(n.title));
      const allowedIds = (targets ?? []).filter((n) => !blocked(n)).map((n) => n.id);

      const { error } = allowedIds.length
        ? await supabase.from("notifications").update(updateFields).in("id", allowedIds)
        : { error: null };
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      await logAuditEvent({
        admin,
        action: "bulk_update",
        entityType: "notifications",
        summary: `Bulk updated ${allowedIds.length} notifications`,
        afterData: updateFields,
      });
      revalidateContent("notifications");
      return NextResponse.json({ updated: allowedIds.length, skipped });
    }

    const parsed = notificationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });
    }

    const input = parsed.data;
    if (input.publication_status === "published" && !admin.permissions.can_publish && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to publish notifications directly." }, { status: 403 });
    }

    // Minimum to publish (PRD §16.5, §24.1; roadmap P1.3): a summary and the official PDF.
    const publishProblem = input.publication_status === "published" ? publishRequirementError(input) : null;
    if (publishProblem) return NextResponse.json({ error: publishProblem }, { status: 400 });

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const computedLifecycle = calculateLifecycleStatus({
        openingDate: input.application_opening_date,
        closingDate: input.application_closing_date,
        examDate: input.exam_date,
        manualStatus: input.lifecycle_status,
        overrideReason: input.lifecycle_override_reason,
      });
      const { qualification_ids, linked_exam_id, update_reason: _r, ...dbFields } = input;
      void _r;
      const createdId = newPreviewUuid();
      const now = new Date().toISOString();
      const created = {
        id: createdId,
        ...dbFields,
        slug: slugify(input.slug || input.title),
        lifecycle_status: computedLifecycle,
        full_description_html: sanitizeRichHtml(input.full_description_html),
        selection_process_html: sanitizeRichHtml(input.selection_process_html),
        how_to_apply_html: sanitizeRichHtml(input.how_to_apply_html),
        required_documents_html: sanitizeRichHtml(input.required_documents_html),
        published_at: input.publication_status === "published" ? now : null,
        last_verified_at: null,
        created_at: now,
        updated_at: now,
      };
      db.notifications.unshift(created);
      qualification_ids.forEach((qid) => db.notification_qualifications.push({ notification_id: createdId, qualification_id: qid }));
      if (linked_exam_id) db.exam_notifications.push({ exam_id: linked_exam_id, notification_id: createdId, cycle_year: new Date().getFullYear() });
      replaceChildrenInPreview(db as unknown as Record<string, Array<Record<string, unknown>>>, createdId, normaliseChildren(body), newPreviewUuid);
      persistPreviewDb();
      await logAuditEvent({ admin, action: "create", entityType: "notification", entityId: createdId, summary: `Created notification: ${created.title}` });
      revalidateContent("notifications", `/notifications/${created.slug}`);
      return NextResponse.json({ item: created }, { status: 201 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const computedLifecycle = calculateLifecycleStatus({
      openingDate: input.application_opening_date,
      closingDate: input.application_closing_date,
      examDate: input.exam_date,
      manualStatus: input.lifecycle_status,
      overrideReason: input.lifecycle_override_reason,
    });

    const { qualification_ids, linked_exam_id, update_reason: _reason, ...dbFields } = input;
    void _reason;

    const record = {
      ...dbFields,
      slug: slugify(input.slug || input.title),
      lifecycle_status: computedLifecycle,
      full_description_html: sanitizeRichHtml(input.full_description_html),
      selection_process_html: sanitizeRichHtml(input.selection_process_html),
      how_to_apply_html: sanitizeRichHtml(input.how_to_apply_html),
      required_documents_html: sanitizeRichHtml(input.required_documents_html),
      published_at: input.publication_status === "published" ? new Date().toISOString() : null,
      // "Checked against the official notification" is earned on the Verify screen, not by publishing.
      last_verified_at: null,
      created_by: admin.id,
      updated_by: admin.id,
    };

    // One transaction: the notification and every row, or nothing (migration 0012).
    const { data: createdId, error: saveError } = await supabase.rpc("save_notification", {
      p_id: null,
      p_record: record,
      p_children: { ...normaliseChildren(body), qualification_ids, linked_exam_id: linked_exam_id ?? null },
      p_update: null,
    });
    if (saveError || !createdId) {
      return NextResponse.json({ error: saveError?.message ?? "Failed to create notification" }, { status: 400 });
    }
    const { data: created } = await supabase.from("notifications").select("*").eq("id", createdId).single();
    if (!created) return NextResponse.json({ error: "Saved, but couldn't read it back." }, { status: 500 });

    await logAuditEvent({
      admin,
      action: "create",
      entityType: "notification",
      entityId: created.id,
      summary: `Created notification: ${created.title}`,
      afterData: created,
    });

    revalidateContent("notifications", `/notifications/${created.slug}`);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

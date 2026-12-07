import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, calculateLifecycleStatus, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { notificationSchema } from "@/lib/validators/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { revalidateContent } from "@/lib/cache/revalidate";
import { slugify } from "@/lib/seo/metadata";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";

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

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const idx = db.notifications.findIndex((n) => n.id === id);
      if (idx === -1) return NextResponse.json({ error: "Notification not found" }, { status: 404 });
      const beforeRow = db.notifications[idx];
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
        last_verified_at: input.publication_status === "published" ? now : beforeRow.last_verified_at,
        updated_at: now,
      };
      db.notifications[idx] = updated;
      db.notification_qualifications = db.notification_qualifications.filter((q) => q.notification_id !== id);
      qualification_ids.forEach((qid) => db.notification_qualifications.push({ notification_id: id, qualification_id: qid }));
      db.exam_notifications = db.exam_notifications.filter((e) => e.notification_id !== id);
      if (linked_exam_id) db.exam_notifications.push({ exam_id: linked_exam_id, notification_id: id, cycle_year: new Date().getFullYear() });
      if (Array.isArray(body.vacancies)) {
        db.notification_vacancies = db.notification_vacancies.filter((v) => v.notification_id !== id);
        body.vacancies.forEach((v: Record<string, unknown>, i: number) => db.notification_vacancies.push({ id: newPreviewUuid(), notification_id: id, ...v, sort_order: i }));
      }
      if (Array.isArray(body.dates)) {
        db.notification_dates = db.notification_dates.filter((d) => d.notification_id !== id);
        body.dates.forEach((d: Record<string, unknown>, i: number) => db.notification_dates.push({ id: newPreviewUuid(), notification_id: id, ...d, sort_order: i }));
      }
      if (Array.isArray(body.fees)) {
        db.notification_fees = db.notification_fees.filter((f) => f.notification_id !== id);
        body.fees.forEach((f: Record<string, unknown>, i: number) => db.notification_fees.push({ id: newPreviewUuid(), notification_id: id, ...f, sort_order: i }));
      }
      if (Array.isArray(body.eligibility)) {
        db.notification_eligibility = db.notification_eligibility.filter((e) => e.notification_id !== id);
        body.eligibility.forEach((e: Record<string, unknown>, i: number) => db.notification_eligibility.push({ id: newPreviewUuid(), notification_id: id, ...e, sort_order: i }));
      }
      if (Array.isArray(body.documents)) {
        db.notification_documents = db.notification_documents.filter((d) => d.notification_id !== id);
        body.documents.forEach((d: Record<string, unknown>, i: number) => db.notification_documents.push({ id: newPreviewUuid(), notification_id: id, ...d, sort_order: i }));
      }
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
      archived_at: input.publication_status === "archived" ? new Date().toISOString() : null,
      last_verified_at: input.publication_status === "published" ? new Date().toISOString() : beforeRow.last_verified_at,
      updated_by: admin.id,
    };

    const { data: updated, error } = await supabase
      .from("notifications")
      .update(record)
      .eq("id", id)
      .select()
      .single();

    if (error || !updated) {
      return NextResponse.json({ error: error?.message ?? "Failed to update notification" }, { status: 400 });
    }

    // Replace M2M qualifications
    await supabase.from("notification_qualifications").delete().eq("notification_id", id);
    if (qualification_ids.length > 0) {
      await supabase
        .from("notification_qualifications")
        .insert(qualification_ids.map((qid) => ({ notification_id: id, qualification_id: qid })));
    }

    // Replace linked exam
    await supabase.from("exam_notifications").delete().eq("notification_id", id);
    if (linked_exam_id) {
      await supabase.from("exam_notifications").insert({
        exam_id: linked_exam_id,
        notification_id: id,
        cycle_year: new Date().getFullYear(),
      });
    }

    // Replace child tables if provided
    if (Array.isArray(body.vacancies)) {
      await supabase.from("notification_vacancies").delete().eq("notification_id", id);
      if (body.vacancies.length > 0) {
        await supabase.from("notification_vacancies").insert(
          body.vacancies.map((v: Record<string, unknown>, idx: number) => ({
            notification_id: id,
            post_name: String(v.post_name ?? ""),
            category_name: String(v.category_name ?? "Total"),
            vacancy_count: v.vacancy_count !== undefined && v.vacancy_count !== "" ? Number(v.vacancy_count) : null,
            vacancy_note: v.vacancy_note ? String(v.vacancy_note) : null,
            pay_level: v.pay_level ? String(v.pay_level) : null,
            sort_order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.dates)) {
      await supabase.from("notification_dates").delete().eq("notification_id", id);
      if (body.dates.length > 0) {
        await supabase.from("notification_dates").insert(
          body.dates.map((d: Record<string, unknown>, idx: number) => ({
            notification_id: id,
            event_type: String(d.event_type ?? "other"),
            event_label: String(d.event_label ?? ""),
            exact_date: d.exact_date ? String(d.exact_date) : null,
            date_precision: String(d.date_precision ?? "exact"),
            display_text: String(d.display_text ?? "To be announced"),
            sort_order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.fees)) {
      await supabase.from("notification_fees").delete().eq("notification_id", id);
      if (body.fees.length > 0) {
        await supabase.from("notification_fees").insert(
          body.fees.map((f: Record<string, unknown>, idx: number) => ({
            notification_id: id,
            applicant_category: String(f.applicant_category ?? "General / UR"),
            fee_display_text: String(f.fee_display_text ?? "Refer to official notification"),
            exemption_note: f.exemption_note ? String(f.exemption_note) : null,
            sort_order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.eligibility)) {
      await supabase.from("notification_eligibility").delete().eq("notification_id", id);
      if (body.eligibility.length > 0) {
        await supabase.from("notification_eligibility").insert(
          body.eligibility.map((e: Record<string, unknown>, idx: number) => ({
            notification_id: id,
            post_name: e.post_name ? String(e.post_name) : null,
            educational_qualification: String(e.educational_qualification ?? "Refer to official notification"),
            official_wording: e.official_wording ? String(e.official_wording) : null,
            simplified_explanation: e.simplified_explanation ? String(e.simplified_explanation) : null,
            sort_order: idx,
          }))
        );
      }
    }

    if (Array.isArray(body.documents)) {
      await supabase.from("notification_documents").delete().eq("notification_id", id);
      if (body.documents.length > 0) {
        await supabase.from("notification_documents").insert(
          body.documents.map((d: Record<string, unknown>, idx: number) => ({
            notification_id: id,
            document_type: String(d.document_type ?? "official_pdf"),
            title: String(d.title ?? "Official Document"),
            language_label: String(d.language_label ?? "English"),
            external_url: d.external_url ? String(d.external_url) : null,
            sort_order: idx,
          }))
        );
      }
    }

    // Record Notification Update History (PRD §5.5 & §24.3)
    if (update_reason && update_reason.trim()) {
      await supabase.from("notification_updates").insert({
        notification_id: id,
        update_title: "Notification Details Updated",
        field_changed:
          beforeRow.application_closing_date !== updated.application_closing_date
            ? "application_closing_date"
            : beforeRow.total_vacancies !== updated.total_vacancies
            ? "total_vacancies"
            : "general",
        previous_value:
          beforeRow.application_closing_date !== updated.application_closing_date
            ? String(beforeRow.application_closing_date ?? "N/A")
            : String(beforeRow.total_vacancies ?? "N/A"),
        new_value:
          beforeRow.application_closing_date !== updated.application_closing_date
            ? String(updated.application_closing_date ?? "N/A")
            : String(updated.total_vacancies ?? "N/A"),
        reason: update_reason.trim(),
        source_url: updated.official_corrigendum_url || updated.official_recruitment_url,
        is_public_correction: true,
        updated_by: admin.id,
      });
    }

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

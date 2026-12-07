import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, calculateLifecycleStatus, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { notificationSchema } from "@/lib/validators/schemas";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { revalidateContent } from "@/lib/cache/revalidate";
import { slugify } from "@/lib/seo/metadata";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";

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
        "id, title, slug, advertisement_number, jurisdiction_level, publication_status, lifecycle_status, total_vacancies, application_closing_date, source_organisation_name, published_at, updated_at, states(name), union_territories(name), organisations(name)"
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
      if (!isSupabaseConfigured()) {
        const db = getPreviewDb();
        let count = 0;
        db.notifications = db.notifications.map((n) => {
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
        return NextResponse.json({ updated: count });
      }

      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

      const updateFields: Record<string, unknown> = { updated_by: admin.id };
      if (body.publication_status) updateFields.publication_status = body.publication_status;
      if (body.lifecycle_status) updateFields.lifecycle_status = body.lifecycle_status;
      if (body.publication_status === "archived") updateFields.archived_at = new Date().toISOString();

      const { error } = await supabase.from("notifications").update(updateFields).in("id", body.ids);
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });

      await logAuditEvent({
        admin,
        action: "bulk_update",
        entityType: "notifications",
        summary: `Bulk updated ${body.ids.length} notifications`,
        afterData: updateFields,
      });
      revalidateContent("notifications");
      return NextResponse.json({ updated: body.ids.length });
    }

    const parsed = notificationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Validation failed" }, { status: 400 });
    }

    const input = parsed.data;
    if (input.publication_status === "published" && !admin.permissions.can_publish && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to publish notifications directly." }, { status: 403 });
    }

    // Enforce minimum publication requirements (PRD §16.5 & §24.1)
    if (input.publication_status === "published") {
      if (!input.short_description.trim() || (!input.official_recruitment_url && !input.official_notification_pdf_url)) {
        return NextResponse.json(
          { error: "Before publishing, provide a short description and at least one verified official source URL or PDF." },
          { status: 400 }
        );
      }
    }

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
        last_verified_at: input.publication_status === "published" ? now : null,
        created_at: now,
        updated_at: now,
      };
      db.notifications.unshift(created);
      qualification_ids.forEach((qid) => db.notification_qualifications.push({ notification_id: createdId, qualification_id: qid }));
      if (linked_exam_id) db.exam_notifications.push({ exam_id: linked_exam_id, notification_id: createdId, cycle_year: new Date().getFullYear() });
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
      last_verified_at: input.publication_status === "published" ? new Date().toISOString() : null,
      created_by: admin.id,
      updated_by: admin.id,
    };

    const { data: created, error } = await supabase
      .from("notifications")
      .insert(record)
      .select()
      .single();

    if (error || !created) {
      return NextResponse.json({ error: error?.message ?? "Failed to create notification" }, { status: 400 });
    }

    // Link qualifications & exam & optional sub-items
    if (qualification_ids.length > 0) {
      await supabase
        .from("notification_qualifications")
        .insert(qualification_ids.map((qid) => ({ notification_id: created.id, qualification_id: qid })));
    }
    if (linked_exam_id) {
      await supabase.from("exam_notifications").insert({
        exam_id: linked_exam_id,
        notification_id: created.id,
        cycle_year: new Date().getFullYear(),
      });
    }

    if (Array.isArray(body.vacancies) && body.vacancies.length > 0) {
      await supabase.from("notification_vacancies").insert(
        body.vacancies.map((v: Record<string, unknown>, idx: number) => ({
          notification_id: created.id,
          post_name: String(v.post_name ?? ""),
          category_name: String(v.category_name ?? "Total"),
          vacancy_count: v.vacancy_count !== undefined && v.vacancy_count !== "" ? Number(v.vacancy_count) : null,
          vacancy_note: v.vacancy_note ? String(v.vacancy_note) : null,
          pay_level: v.pay_level ? String(v.pay_level) : null,
          sort_order: idx,
        }))
      );
    }

    if (Array.isArray(body.dates) && body.dates.length > 0) {
      await supabase.from("notification_dates").insert(
        body.dates.map((d: Record<string, unknown>, idx: number) => ({
          notification_id: created.id,
          event_type: String(d.event_type ?? "other"),
          event_label: String(d.event_label ?? ""),
          exact_date: d.exact_date ? String(d.exact_date) : null,
          date_precision: String(d.date_precision ?? "exact"),
          display_text: String(d.display_text ?? "To be announced"),
          sort_order: idx,
        }))
      );
    }

    if (Array.isArray(body.fees) && body.fees.length > 0) {
      await supabase.from("notification_fees").insert(
        body.fees.map((f: Record<string, unknown>, idx: number) => ({
          notification_id: created.id,
          applicant_category: String(f.applicant_category ?? "General / UR"),
          fee_display_text: String(f.fee_display_text ?? "Refer to official notification"),
          exemption_note: f.exemption_note ? String(f.exemption_note) : null,
          sort_order: idx,
        }))
      );
    }

    if (Array.isArray(body.eligibility) && body.eligibility.length > 0) {
      await supabase.from("notification_eligibility").insert(
        body.eligibility.map((e: Record<string, unknown>, idx: number) => ({
          notification_id: created.id,
          post_name: e.post_name ? String(e.post_name) : null,
          educational_qualification: String(e.educational_qualification ?? "Refer to official notification"),
          official_wording: e.official_wording ? String(e.official_wording) : null,
          simplified_explanation: e.simplified_explanation ? String(e.simplified_explanation) : null,
          sort_order: idx,
        }))
      );
    }

    if (Array.isArray(body.documents) && body.documents.length > 0) {
      await supabase.from("notification_documents").insert(
        body.documents.map((d: Record<string, unknown>, idx: number) => ({
          notification_id: created.id,
          document_type: String(d.document_type ?? "official_pdf"),
          title: String(d.title ?? "Official Document"),
          language_label: String(d.language_label ?? "English"),
          external_url: d.external_url ? String(d.external_url) : null,
          sort_order: idx,
        }))
      );
    }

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

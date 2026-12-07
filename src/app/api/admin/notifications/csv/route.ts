import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { slugify } from "@/lib/seo/metadata";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? "");
  const neutralized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (neutralized.includes(",") || neutralized.includes('"') || neutralized.includes("\n")) {
    return `"${neutralized.replace(/"/g, '""')}"`;
  }
  return neutralized;
}

export async function GET() {
  try {
    await assertApiAdmin();
    let rowsData: Array<Record<string, unknown>> = [];

    if (!isSupabaseConfigured()) {
      rowsData = getPreviewDb().notifications;
    } else {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

      const { data, error } = await supabase
        .from("notifications")
        .select(
          "id, title, slug, advertisement_number, post_name, jurisdiction_level, publication_status, lifecycle_status, total_vacancies, application_opening_date, application_closing_date, official_recruitment_url, source_organisation_name, published_at"
        )
        .order("updated_at", { ascending: false });

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      rowsData = (data ?? []) as Array<Record<string, unknown>>;
    }

    const headers = [
      "id",
      "title",
      "slug",
      "advertisement_number",
      "post_name",
      "jurisdiction_level",
      "publication_status",
      "lifecycle_status",
      "total_vacancies",
      "application_opening_date",
      "application_closing_date",
      "official_recruitment_url",
      "source_organisation_name",
      "published_at",
    ];

    const lines = [
      headers.join(","),
      ...rowsData.map((row) =>
        headers.map((h) => escapeCsvCell(row[h])).join(",")
      ),
    ];

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="notifications-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

// Validate & stage CSV rows as Drafts (never auto-publishes per PRD §16.6)
export async function POST(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    const body = await req.json();
    const rows = Array.isArray(body.rows) ? (body.rows as Record<string, unknown>[]) : [];

    if (rows.length === 0) {
      return NextResponse.json({ error: "No CSV rows supplied." }, { status: 400 });
    }

    const errors: { row: number; message: string }[] = [];
    const validDrafts: Record<string, unknown>[] = [];

    rows.forEach((row, index) => {
      const rowNum = index + 1;
      const title = String(row.title ?? "").trim();
      const level = String(row.jurisdiction_level ?? "central").trim().toLowerCase();
      const sourceUrl = String(row.official_recruitment_url ?? "").trim();

      if (title.length < 3) {
        errors.push({ row: rowNum, message: "Title must be at least 3 characters." });
        return;
      }
      if (!["central", "state", "ut"].includes(level)) {
        errors.push({ row: rowNum, message: `Invalid jurisdiction_level "${level}".` });
        return;
      }
      if (sourceUrl && !/^https?:\/\/.+/.test(sourceUrl)) {
        errors.push({ row: rowNum, message: "Invalid official_recruitment_url." });
        return;
      }

      validDrafts.push({
        title,
        slug: slugify(String(row.slug ?? "") || title),
        short_description: String(row.short_description ?? "").trim(),
        advertisement_number: row.advertisement_number ? String(row.advertisement_number).trim() : null,
        post_name: row.post_name ? String(row.post_name).trim() : null,
        jurisdiction_level: level,
        publication_status: "draft", // Always staged as draft for verification
        lifecycle_status: "application_upcoming",
        total_vacancies: row.total_vacancies ? Number(row.total_vacancies) : null,
        application_opening_date: row.application_opening_date || null,
        application_closing_date: row.application_closing_date || null,
        official_recruitment_url: sourceUrl || null,
        source_organisation_name: row.source_organisation_name ? String(row.source_organisation_name).trim() : null,
        created_by: admin.id,
        updated_by: admin.id,
      });
    });

    if (errors.length > 0 && !body.skipInvalid) {
      return NextResponse.json({ imported: 0, errors }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const now = new Date().toISOString();
      validDrafts.forEach((d) => {
        db.notifications.unshift({ id: newPreviewUuid(), ...d, created_at: now, updated_at: now });
      });
      persistPreviewDb();
      await logAuditEvent({
        admin,
        action: "csv_import",
        entityType: "notifications",
        summary: `Imported ${validDrafts.length} draft notifications (${errors.length} row errors)`,
      });
      return NextResponse.json({ imported: validDrafts.length, errors });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    let insertedCount = 0;
    if (validDrafts.length > 0) {
      const { data, error } = await supabase.from("notifications").insert(validDrafts).select("id");
      if (error) return NextResponse.json({ error: error.message, errors }, { status: 400 });
      insertedCount = data?.length ?? 0;
    }

    await logAuditEvent({
      admin,
      action: "csv_import",
      entityType: "notifications",
      summary: `Imported ${insertedCount} draft notifications (${errors.length} row errors)`,
    });

    return NextResponse.json({ imported: insertedCount, errors });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

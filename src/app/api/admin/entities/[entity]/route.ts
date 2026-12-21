import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { ENTITY_REGISTRY } from "@/lib/admin/entity-registry";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { sanitizeRichHtml } from "@/lib/security/sanitize";
import { revalidateContent } from "@/lib/cache/revalidate";
import { slugify } from "@/lib/seo/metadata";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";
import { hasColumn, pickWritable } from "@/lib/admin/entity-columns";

function sanitizeHtmlFields(payload: Record<string, unknown>) {
  const next = { ...payload };
  for (const [key, val] of Object.entries(next)) {
    if (key.endsWith("_html") && typeof val === "string") {
      next[key] = sanitizeRichHtml(val);
    }
  }
  return next;
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const def = ENTITY_REGISTRY[entity];
    if (!def) {
      return NextResponse.json({ error: "Unknown entity" }, { status: 404 });
    }

    const admin = await assertApiAdmin(def.requiredPermission);
    if (def.superAdminOnly && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb() as unknown as Record<string, Array<Record<string, unknown>>>;
      return NextResponse.json({ items: db[def.table] ?? [] });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });
    }

    const { data, error } = await supabase
      .from(def.table)
      .select("*")
      .order(def.orderBy ?? "created_at", { ascending: def.orderBy === "sort_order" || def.orderBy === "name" });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ items: data ?? [] });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const def = ENTITY_REGISTRY[entity];
    if (!def) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });

    const admin = await assertApiAdmin(def.requiredPermission);
    if (def.superAdminOnly && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const raw = (await req.json()) as Record<string, unknown>;
    // Only this table's real, editable columns are saved (P0.1); ids, authors and timestamps come from the server.
    const payload = sanitizeHtmlFields(pickWritable(def.table, raw).values);

    if (payload.publication_status === "published" && !admin.permissions.can_publish && admin.role !== "super_admin") {
      return NextResponse.json(
        { error: "Your Content Manager account is configured to save drafts or submit for review, not publish directly." },
        { status: 403 }
      );
    }

    if (def.hasSlug && typeof payload.slug === "string" && payload.slug.trim()) {
      payload.slug = slugify(payload.slug);
    } else if (def.hasSlug && typeof payload.title === "string" && !payload.slug) {
      payload.slug = slugify(payload.title);
    } else if (def.hasSlug && typeof payload.name === "string" && !payload.slug) {
      payload.slug = slugify(payload.name);
    }

    if (payload.publication_status === "published" && hasColumn(def.table, "published_at")) {
      payload.published_at = new Date().toISOString();
    }
    if (payload.publication_status === "archived" && hasColumn(def.table, "archived_at")) {
      payload.archived_at = new Date().toISOString();
    }
    // Author columns reference real admin accounts, so they're only set on the live database.
    if (isSupabaseConfigured() && hasColumn(def.table, "created_by")) payload.created_by = admin.id;

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb() as unknown as Record<string, Array<Record<string, unknown>>>;
      const list = db[def.table] ?? [];
      const created = {
        id: newPreviewUuid(),
        ...payload,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      list.unshift(created);
      db[def.table] = list;
      persistPreviewDb();
      await logAuditEvent({
        admin,
        action: "create",
        entityType: entity,
        entityId: String(created.id),
        summary: `Created ${def.label} record (Preview Mode)`,
      });
      if (def.revalidationScope) revalidateContent(def.revalidationScope);
      return NextResponse.json({ item: created }, { status: 201 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data, error } = await supabase.from(def.table).insert(payload).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAuditEvent({
      admin,
      action: "create",
      entityType: entity,
      entityId: data?.id ?? null,
      summary: `Created ${def.label} record`,
      afterData: data,
    });

    if (def.revalidationScope) {
      revalidateContent(def.revalidationScope);
    }

    return NextResponse.json({ item: data }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const def = ENTITY_REGISTRY[entity];
    if (!def) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });

    const admin = await assertApiAdmin(def.requiredPermission);
    if (def.superAdminOnly && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const raw = (await req.json()) as Record<string, unknown>;
    const id = raw.id as string | undefined;
    if (!id) return NextResponse.json({ error: "Missing record id" }, { status: 400 });

    const payload = sanitizeHtmlFields(pickWritable(def.table, raw).values);

    if (payload.publication_status === "published" && !admin.permissions.can_publish && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to publish." }, { status: 403 });
    }
    if (payload.publication_status === "archived" && !admin.permissions.can_archive && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Permission denied to archive." }, { status: 403 });
    }

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb() as unknown as Record<string, Array<Record<string, unknown>>>;
      const list = db[def.table] ?? [];
      const idx = list.findIndex((r) => r.id === id);
      if (idx === -1) return NextResponse.json({ error: "Record not found" }, { status: 404 });
      const beforeRow = list[idx];
      if (def.hasSlug && typeof payload.slug === "string" && payload.slug.trim()) {
        payload.slug = slugify(payload.slug);
      }
      const updated = { ...beforeRow, ...payload, updated_at: new Date().toISOString() };
      list[idx] = updated;
      persistPreviewDb();
      await logAuditEvent({
        admin,
        action: "update",
        entityType: entity,
        entityId: id,
        summary: `Updated ${def.label} record (Preview Mode)`,
      });
      if (def.revalidationScope) revalidateContent(def.revalidationScope);
      return NextResponse.json({ item: updated });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data: beforeRow } = await supabase.from(def.table).select("*").eq("id", id).maybeSingle();

    if (def.hasSlug && typeof payload.slug === "string" && payload.slug.trim()) {
      payload.slug = slugify(payload.slug);
    }

    if (payload.publication_status === "published" && beforeRow && !beforeRow.published_at && hasColumn(def.table, "published_at")) {
      payload.published_at = new Date().toISOString();
    }
    if (hasColumn(def.table, "archived_at") && payload.publication_status !== undefined) {
      payload.archived_at = payload.publication_status === "archived" ? beforeRow?.archived_at ?? new Date().toISOString() : null;
    }
    if (isSupabaseConfigured() && hasColumn(def.table, "updated_by")) payload.updated_by = admin.id;

    const { data, error } = await supabase.from(def.table).update(payload).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    if (
      def.slugPrefix &&
      beforeRow?.slug &&
      data?.slug &&
      beforeRow.slug !== data.slug &&
      beforeRow.publication_status === "published"
    ) {
      const db = createSupabaseServiceClient() ?? supabase;
      await db.from("redirects").upsert(
        {
          source_path: `${def.slugPrefix}/${beforeRow.slug}`,
          destination_path: `${def.slugPrefix}/${data.slug}`,
          status_code: 301,
          reason: `Auto-created on ${entity} slug change`,
          is_active: true,
          created_by: admin.id,
        },
        { onConflict: "source_path" }
      );
    }

    await logAuditEvent({
      admin,
      action: "update",
      entityType: entity,
      entityId: id,
      summary: `Updated ${def.label} record`,
      beforeData: beforeRow,
      afterData: data,
    });

    if (def.revalidationScope) {
      revalidateContent(def.revalidationScope);
    }

    return NextResponse.json({ item: data });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ entity: string }> }
) {
  try {
    const { entity } = await context.params;
    const def = ENTITY_REGISTRY[entity];
    if (!def) return NextResponse.json({ error: "Unknown entity" }, { status: 404 });

    const admin = await assertApiAdmin("can_archive");
    if (def.superAdminOnly && admin.role !== "super_admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id parameter" }, { status: 400 });

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb() as unknown as Record<string, Array<Record<string, unknown>>>;
      const list = db[def.table] ?? [];
      db[def.table] = list.filter((r) => r.id !== id);
      persistPreviewDb();
      await logAuditEvent({
        admin,
        action: "delete",
        entityType: entity,
        entityId: id,
        summary: `Deleted ${def.label} record (Preview Mode)`,
      });
      if (def.revalidationScope) revalidateContent(def.revalidationScope);
      return NextResponse.json({ deleted: true });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data: beforeRow } = await supabase.from(def.table).select("*").eq("id", id).maybeSingle();
    const { error } = await supabase.from(def.table).delete().eq("id", id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });

    await logAuditEvent({
      admin,
      action: "delete",
      entityType: entity,
      entityId: id,
      summary: `Deleted ${def.label} record`,
      beforeData: beforeRow,
    });

    if (def.revalidationScope) {
      revalidateContent(def.revalidationScope);
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

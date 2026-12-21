import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  try {
    const admin = await assertApiAdmin();
    if (admin.role !== "super_admin") {
      return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
    }
    if (!isSupabaseConfigured()) {
      return NextResponse.json({
        items: [
          {
            id: "preview-super-admin",
            full_name: "Preview Super Admin",
            email: "superadmin@preview.local",
            is_active: true,
            mfa_required: false,
            admin_roles: { slug: "super_admin", name: "Super Admin" },
          },
          {
            id: "preview-content-manager",
            full_name: "Preview Content Manager",
            email: "editor@preview.local",
            is_active: true,
            mfa_required: false,
            admin_roles: { slug: "content_manager", name: "Content Manager" },
            admin_permissions: {
              can_publish: true,
              can_archive: true,
              can_manage_leads: true,
              can_manage_ads: true,
              can_manage_seo: true,
              can_manage_homepage: true,
            },
          },
        ],
      });
    }
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data, error } = await supabase
      .from("admin_users")
      .select("*, admin_roles(slug, name), admin_permissions(*)")
      .order("created_at", { ascending: false });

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
    if (admin.role !== "super_admin") {
      return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const serviceClient = createSupabaseServiceClient();
    if (!serviceClient) {
      return NextResponse.json(
        { error: "SUPABASE_SERVICE_ROLE_KEY is required to provision new admin users." },
        { status: 503 }
      );
    }

    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const fullName = String(body.full_name ?? "").trim();
    const roleSlug = body.role_slug === "super_admin" ? "super_admin" : "content_manager";

    if (!email || password.length < 12 || !fullName) {
      return NextResponse.json(
        { error: "Valid email, full name, and strong password (12+ chars) are required." },
        { status: 400 }
      );
    }

    const { data: roleRow } = await serviceClient
      .from("admin_roles")
      .select("id")
      .eq("slug", roleSlug)
      .single();

    if (!roleRow) {
      return NextResponse.json({ error: "Role not found in database." }, { status: 400 });
    }

    const { data: authUser, error: authErr } = await serviceClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (authErr || !authUser.user) {
      return NextResponse.json({ error: authErr?.message ?? "Failed to create auth user" }, { status: 400 });
    }

    const { data: createdAdmin, error: adminErr } = await serviceClient
      .from("admin_users")
      .insert({
        id: authUser.user.id,
        role_id: roleRow.id,
        full_name: fullName,
        email,
        is_active: true,
        mfa_required: roleSlug === "super_admin",
      })
      .select()
      .single();

    if (adminErr) {
      return NextResponse.json({ error: adminErr.message }, { status: 400 });
    }

    await serviceClient.from("admin_permissions").insert({
      admin_user_id: authUser.user.id,
      can_publish: body.can_publish !== false,
      can_archive: body.can_archive !== false,
      can_manage_leads: body.can_manage_leads !== false,
      can_manage_ads: body.can_manage_ads !== false,
      can_manage_seo: body.can_manage_seo !== false,
      can_manage_homepage: body.can_manage_homepage !== false,
    });

    await logAuditEvent({
      admin,
      action: "create_admin",
      entityType: "admin_users",
      entityId: authUser.user.id,
      summary: `Provisioned ${roleSlug} account for ${email}`,
    });

    return NextResponse.json({ item: createdAdmin }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    if (admin.role !== "super_admin") {
      return NextResponse.json({ error: "Super Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const userId = String(body.id ?? "");
    if (!userId) return NextResponse.json({ error: "Missing user id" }, { status: 400 });

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    if (typeof body.is_active === "boolean") {
      await supabase.from("admin_users").update({ is_active: body.is_active }).eq("id", userId);
    }

    if (body.permissions) {
      await supabase
        .from("admin_permissions")
        .upsert({
          admin_user_id: userId,
          can_publish: Boolean(body.permissions.can_publish),
          can_archive: Boolean(body.permissions.can_archive),
          can_manage_leads: Boolean(body.permissions.can_manage_leads),
          can_manage_ads: Boolean(body.permissions.can_manage_ads),
          can_manage_seo: Boolean(body.permissions.can_manage_seo),
          can_manage_homepage: Boolean(body.permissions.can_manage_homepage),
        }, { onConflict: "admin_user_id" });
    }

    await logAuditEvent({
      admin,
      action: "update_permissions",
      entityType: "admin_users",
      entityId: userId,
      summary: "Updated admin active state / permissions",
      afterData: body,
    });

    return NextResponse.json({ updated: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

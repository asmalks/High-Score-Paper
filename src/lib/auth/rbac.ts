import { cookies } from "next/headers";
import { PREVIEW_COOKIE, readPreviewSession } from "@/lib/auth/preview-session";
import { redirect } from "next/navigation";
import { createSupabaseServerClient, createSupabaseServiceClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";

export type AdminRoleSlug = "super_admin" | "content_manager";

export type AdminPermissionKey =
  | "can_publish"
  | "can_archive"
  | "can_manage_leads"
  | "can_manage_ads"
  | "can_manage_seo"
  | "can_manage_homepage";

export interface AdminPermissions {
  can_publish: boolean;
  can_archive: boolean;
  can_manage_leads: boolean;
  can_manage_ads: boolean;
  can_manage_seo: boolean;
  can_manage_homepage: boolean;
}

export interface AdminContext {
  id: string;
  email: string;
  fullName: string;
  role: AdminRoleSlug;
  isActive: boolean;
  mfaRequired: boolean;
  permissions: AdminPermissions;
}

const FULL_PERMISSIONS: AdminPermissions = {
  can_publish: true,
  can_archive: true,
  can_manage_leads: true,
  can_manage_ads: true,
  can_manage_seo: true,
  can_manage_homepage: true,
};

export async function getCurrentAdmin(): Promise<AdminContext | null> {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    // Signed, expiring, and switched off on deployed builds without a passcode.
    const previewRole = readPreviewSession(cookieStore.get(PREVIEW_COOKIE)?.value);
    if (previewRole === "super_admin") {
      return {
        id: "preview-super-admin",
        email: "superadmin@preview.local",
        fullName: "Preview Super Admin",
        role: "super_admin",
        isActive: true,
        mfaRequired: false,
        permissions: FULL_PERMISSIONS,
      };
    }
    if (previewRole === "content_manager") {
      return {
        id: "preview-content-manager",
        email: "editor@preview.local",
        fullName: "Preview Content Manager",
        role: "content_manager",
        isActive: true,
        mfaRequired: false,
        permissions: {
          can_publish: true,
          can_archive: true,
          can_manage_leads: true,
          can_manage_ads: true,
          can_manage_seo: true,
          can_manage_homepage: true,
        },
      };
    }
    return null;
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: adminRow } = await supabase
    .from("admin_users")
    .select(
      "id, email, full_name, is_active, mfa_required, admin_roles(slug), admin_permissions(can_publish, can_archive, can_manage_leads, can_manage_ads, can_manage_seo, can_manage_homepage)"
    )
    .eq("id", user.id)
    .maybeSingle();

  if (!adminRow || !adminRow.is_active) return null;

  const roleData = Array.isArray(adminRow.admin_roles) ? adminRow.admin_roles[0] : adminRow.admin_roles;
  const roleSlug = (roleData?.slug as AdminRoleSlug) ?? "content_manager";

  // Enforce MFA when Super Admin has enrolled a verified TOTP factor or mfa_required is true
  if (roleSlug === "super_admin" && adminRow.mfa_required) {
    const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
      return null;
    }
  }

  const permsRow = Array.isArray(adminRow.admin_permissions)
    ? adminRow.admin_permissions[0]
    : adminRow.admin_permissions;

  const permissions: AdminPermissions =
    roleSlug === "super_admin"
      ? FULL_PERMISSIONS
      : {
          can_publish: permsRow?.can_publish ?? true,
          can_archive: permsRow?.can_archive ?? true,
          can_manage_leads: permsRow?.can_manage_leads ?? true,
          can_manage_ads: permsRow?.can_manage_ads ?? true,
          can_manage_seo: permsRow?.can_manage_seo ?? true,
          can_manage_homepage: permsRow?.can_manage_homepage ?? true,
        };

  return {
    id: adminRow.id,
    email: adminRow.email,
    fullName: adminRow.full_name,
    role: roleSlug,
    isActive: adminRow.is_active,
    mfaRequired: adminRow.mfa_required,
    permissions,
  };
}

export async function requireAdmin(requiredPermission?: AdminPermissionKey): Promise<AdminContext> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }
  if (requiredPermission && admin.role !== "super_admin" && !admin.permissions[requiredPermission]) {
    redirect("/admin/dashboard?error=forbidden");
  }
  return admin;
}

export async function requireSuperAdmin(): Promise<AdminContext> {
  const admin = await requireAdmin();
  if (admin.role !== "super_admin") {
    redirect("/admin/dashboard?error=super_admin_only");
  }
  return admin;
}

export async function assertApiAdmin(requiredPermission?: AdminPermissionKey): Promise<AdminContext> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    throw new Error("UNAUTHORIZED");
  }
  if (requiredPermission && admin.role !== "super_admin" && !admin.permissions[requiredPermission]) {
    throw new Error("FORBIDDEN");
  }
  return admin;
}

export async function logAuditEvent(params: {
  admin: AdminContext;
  action: string;
  entityType: string;
  entityId?: string | null;
  summary: string;
  beforeData?: unknown;
  afterData?: unknown;
}) {
  if (!isSupabaseConfigured()) {
    const db = getPreviewDb();
    db.audit_logs.unshift({
      id: newPreviewUuid(),
      admin_user_id: params.admin.id,
      actor_email: params.admin.email,
      action: params.action,
      entity_type: params.entityType,
      entity_id: params.entityId ?? null,
      summary: params.summary,
      created_at: new Date().toISOString(),
    });
    persistPreviewDb();
    return;
  }

  const client = createSupabaseServiceClient() ?? (await createSupabaseServerClient());
  if (!client) return;

  await client.from("audit_logs").insert({
    admin_user_id: params.admin.id,
    actor_email: params.admin.email,
    action: params.action,
    entity_type: params.entityType,
    entity_id: params.entityId ?? null,
    summary: params.summary,
    before_data: params.beforeData ?? null,
    after_data: params.afterData ?? null,
  });
}

export type LifecycleStatus =
  | "application_upcoming"
  | "application_open"
  | "application_closed"
  | "exam_scheduled"
  | "admit_card_released"
  | "result_published"
  | "cancelled";

export function calculateLifecycleStatus(input: {
  openingDate?: string | null;
  closingDate?: string | null;
  examDate?: string | null;
  manualStatus?: LifecycleStatus | null;
  overrideReason?: string | null;
}): LifecycleStatus {
  if (input.manualStatus && input.overrideReason && input.overrideReason.trim().length > 0) {
    return input.manualStatus;
  }

  const today = new Date().toISOString().slice(0, 10);

  if (input.manualStatus && ["admit_card_released", "result_published", "cancelled"].includes(input.manualStatus)) {
    return input.manualStatus;
  }

  if (input.closingDate && today > input.closingDate) {
    if (input.examDate && today <= input.examDate) {
      return "exam_scheduled";
    }
    return "application_closed";
  }

  if (input.openingDate && today < input.openingDate) {
    return "application_upcoming";
  }

  if (input.closingDate && today <= input.closingDate) {
    return "application_open";
  }

  return input.manualStatus ?? "application_upcoming";
}

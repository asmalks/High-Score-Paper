import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { validateUploadFile } from "@/lib/security/sanitize";
import { publicEnv, isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";

export async function GET() {
  try {
    await assertApiAdmin();
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ items: getPreviewDb().media_assets });
    }
    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const { data, error } = await supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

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
    const formData = await req.formData();
    const file = formData.get("file");
    const bucket = (formData.get("bucket") as string) || "public-media";
    const assetCategory = (formData.get("asset_category") as string) || "general";
    const altText = (formData.get("alt_text") as string) || "";
    const caption = (formData.get("caption") as string) || "";
    const description = (formData.get("description") as string) || "";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (!["public-media", "public-resources", "restricted-admin", "temp-uploads"].includes(bucket)) {
      return NextResponse.json({ error: "Invalid storage bucket." }, { status: 400 });
    }

    const validation = validateUploadFile({
      fileName: file.name,
      mimeType: file.type,
      sizeBytes: file.size,
      bucket: bucket as "public-media" | "public-resources" | "restricted-admin" | "temp-uploads",
    });

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const arrayBuffer = await file.arrayBuffer();
      const checksum = crypto.createHash("sha256").update(Buffer.from(arrayBuffer)).digest("hex");
      const existing = db.media_assets.find((m) => m.checksum_sha256 === checksum && m.bucket === bucket);
      if (existing) {
        return NextResponse.json({ item: existing, duplicateDetected: true });
      }
      const asset = {
        id: newPreviewUuid(),
        bucket,
        storage_path: `${new Date().toISOString().slice(0, 7)}/${Date.now()}-${file.name}`,
        public_url: bucket === "restricted-admin" ? null : `https://preview.local/storage/${bucket}/${encodeURIComponent(file.name)}`,
        file_name: file.name,
        mime_type: file.type,
        file_size_bytes: file.size,
        checksum_sha256: checksum,
        asset_category: assetCategory,
        alt_text: altText || null,
        caption: caption || null,
        description: description || null,
        created_at: new Date().toISOString(),
      };
      db.media_assets.unshift(asset);
      persistPreviewDb();
      await logAuditEvent({ admin, action: "upload", entityType: "media_assets", entityId: asset.id, summary: `Uploaded ${file.name} (Preview Mode)` });
      return NextResponse.json({ item: asset, duplicateDetected: false }, { status: 201 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const checksum = crypto.createHash("sha256").update(buffer).digest("hex");

    // Duplicate detection (PRD §16.7)
    const { data: existing } = await supabase
      .from("media_assets")
      .select("*")
      .eq("checksum_sha256", checksum)
      .eq("bucket", bucket)
      .maybeSingle();

    if (existing) {
      return NextResponse.json({ item: existing, duplicateDetected: true });
    }

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const storagePath = `${new Date().toISOString().slice(0, 7)}/${Date.now()}-${safeFileName}`;

    const { error: uploadError } = await supabase.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
    }

    const publicUrl =
      bucket === "public-media" || bucket === "public-resources"
        ? `${publicEnv.supabaseUrl}/storage/v1/object/public/${bucket}/${storagePath}`
        : null;

    const { data: asset, error: dbError } = await supabase
      .from("media_assets")
      .insert({
        bucket,
        storage_path: storagePath,
        public_url: publicUrl,
        file_name: file.name,
        mime_type: file.type,
        file_size_bytes: file.size,
        checksum_sha256: checksum,
        asset_category: assetCategory,
        alt_text: altText || null,
        caption: caption || null,
        description: description || null,
        uploaded_by: admin.id,
      })
      .select()
      .single();

    if (dbError) {
      return NextResponse.json({ error: dbError.message }, { status: 400 });
    }

    await logAuditEvent({
      admin,
      action: "upload",
      entityType: "media_assets",
      entityId: asset.id,
      summary: `Uploaded ${file.name} to ${bucket}`,
    });

    return NextResponse.json({ item: asset, duplicateDetected: false }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    return NextResponse.json({ error: msg }, { status: msg === "UNAUTHORIZED" ? 401 : 500 });
  }
}

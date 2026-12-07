import { NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb } from "@/lib/preview/local-store";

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
    const admin = await assertApiAdmin("can_manage_leads");
    let rowsData: Array<Record<string, unknown>> = [];

    if (!isSupabaseConfigured()) {
      rowsData = getPreviewDb().leads;
    } else {
      const supabase = await createSupabaseServerClient();
      if (!supabase) return NextResponse.json({ error: "Supabase not configured" }, { status: 503 });

      const { data, error } = await supabase
        .from("leads")
        .select(
          "id, name, mobile_number, email, target_exam_text, qualification, state_name, preferred_language, preparation_stage, source_page, utm_campaign, consent_given, follow_up_status, integration_status, created_at"
        )
        .order("created_at", { ascending: false });

      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      rowsData = (data ?? []) as Array<Record<string, unknown>>;
    }

    const headers = [
      "id",
      "name",
      "mobile_number",
      "email",
      "target_exam_text",
      "qualification",
      "state_name",
      "preferred_language",
      "preparation_stage",
      "source_page",
      "utm_campaign",
      "consent_given",
      "follow_up_status",
      "integration_status",
      "created_at",
    ];

    const lines = [
      headers.join(","),
      ...rowsData.map((row) =>
        headers.map((h) => escapeCsvCell(row[h])).join(",")
      ),
    ];

    await logAuditEvent({
      admin,
      action: "export_leads",
      entityType: "leads",
      summary: `Exported ${rowsData.length} leads to CSV`,
    });

    return new NextResponse(lines.join("\n"), {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Error";
    const status = msg === "UNAUTHORIZED" ? 401 : msg === "FORBIDDEN" ? 403 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

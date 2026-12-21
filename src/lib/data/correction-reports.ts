import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb } from "@/lib/preview/local-store";

export interface CorrectionReportRow {
  id: string;
  content_type: string;
  content_id: string | null;
  content_title: string;
  page_path: string;
  field: string;
  correct_value: string;
  source_url: string | null;
  details: string | null;
  reporter_contact: string | null;
  status: "new" | "reviewing" | "fixed" | "rejected";
  admin_note: string | null;
  resolved_at: string | null;
  created_at: string;
}

/** All correction reports, newest first. Callers must already have checked the admin session. */
export async function listCorrectionReports(): Promise<CorrectionReportRow[]> {
  if (!isSupabaseConfigured()) {
    return [...getPreviewDb().correction_reports] as unknown as CorrectionReportRow[];
  }
  const supabase = await createSupabaseServerClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("correction_reports")
    .select(
      "id, content_type, content_id, content_title, page_path, field, correct_value, source_url, details, reporter_contact, status, admin_note, resolved_at, created_at"
    )
    .order("created_at", { ascending: false })
    .limit(500);
  return (data ?? []) as CorrectionReportRow[];
}

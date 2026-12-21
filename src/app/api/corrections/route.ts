import { NextRequest, NextResponse } from "next/server";
import { correctionReportSchema } from "@/lib/validators/schemas";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";
import { checkRateLimit, hashRequestIp, verifyTurnstile } from "@/lib/security/request-guard";

/** Public endpoint behind "Report incorrect information". */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = correctionReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Please complete the required fields." },
      { status: 400 }
    );
  }
  const input = parsed.data;

  // Bots fill the hidden field; pretend success so they don't retry.
  if (input.website_hp) return NextResponse.json({ submitted: true });

  const ipHash = hashRequestIp(req);
  if (await checkRateLimit(`corrections:${ipHash}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "You've sent several reports in a short time. Please try again in a few minutes." },
      { status: 429 }
    );
  }

  if (!(await verifyTurnstile(input.turnstile_token))) {
    return NextResponse.json({ error: "Verification failed. Please reload the page and try again." }, { status: 400 });
  }

  const row = {
    content_type: input.content_type,
    content_id: input.content_id ?? null,
    content_title: input.content_title,
    page_path: input.page_path,
    field: input.field,
    correct_value: input.correct_value,
    source_url: input.source_url || null,
    details: input.details || null,
    reporter_contact: input.reporter_contact || null,
    status: "new",
    ip_hash: ipHash,
  };

  if (!isSupabaseConfigured()) {
    const db = getPreviewDb();
    const now = new Date().toISOString();
    db.correction_reports.unshift({ id: newPreviewUuid(), ...row, created_at: now, updated_at: now });
    persistPreviewDb();
    return NextResponse.json({ submitted: true }, { status: 201 });
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    return NextResponse.json({ error: "Reports can't be saved right now. Please try again later." }, { status: 503 });
  }
  const { error } = await client.from("correction_reports").insert(row);
  if (error) {
    return NextResponse.json({ error: "Reports can't be saved right now. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ submitted: true }, { status: 201 });
}

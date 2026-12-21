import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { interviewExperienceSchema } from "@/lib/validators/schemas";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";
import { checkRateLimit, hashRequestIp, verifyTurnstile } from "@/lib/security/request-guard";
import { slugify } from "@/lib/seo/metadata";

/** Public endpoint behind "Share your interview experience". Saved as pending for an editor. */
export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const parsed = interviewExperienceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Please complete the required fields." }, { status: 400 });
  }
  const input = parsed.data;

  if (input.website_hp) return NextResponse.json({ submitted: true });

  const ipHash = hashRequestIp(req);
  if (await checkRateLimit(`interview:${ipHash}`, 3, 30 * 60 * 1000)) {
    return NextResponse.json({ error: "You've shared a few experiences already. Please try again later." }, { status: 429 });
  }
  if (!(await verifyTurnstile(input.turnstile_token))) {
    return NextResponse.json({ error: "Verification failed. Please reload the page and try again." }, { status: 400 });
  }

  const year = typeof input.interview_year === "number" ? input.interview_year : null;
  const slug = `${slugify(`${input.exam_name} interview experience ${year ?? ""}`).slice(0, 100)}-${randomBytes(3).toString("hex")}`;
  const row = {
    slug,
    exam_id: input.exam_id || null,
    exam_name: input.exam_name,
    post_name: input.post_name || null,
    interview_year: year,
    board_name: input.board_name || null,
    duration_minutes: typeof input.duration_minutes === "number" ? input.duration_minutes : null,
    outcome: input.outcome,
    questions_text: input.questions_text,
    experience_text: input.experience_text || null,
    tips_text: input.tips_text || null,
    display_name: input.display_name || null,
    contact: input.contact || null,
    ip_hash: ipHash,
    status: "pending",
  };

  if (!isSupabaseConfigured()) {
    const db = getPreviewDb();
    if (row.exam_id && !db.exams.some((e) => e.id === row.exam_id)) row.exam_id = null;
    const now = new Date().toISOString();
    db.interview_experiences.unshift({ id: newPreviewUuid(), ...row, created_at: now, updated_at: now });
    persistPreviewDb();
    return NextResponse.json({ submitted: true }, { status: 201 });
  }

  const client = createSupabaseServiceClient();
  if (!client) {
    return NextResponse.json({ error: "We can't save this right now. Please try again later." }, { status: 503 });
  }
  let { error } = await client.from("interview_experiences").insert(row);
  if (error && row.exam_id) {
    // An exam id that no longer exists shouldn't lose the candidate's write-up.
    ({ error } = await client.from("interview_experiences").insert({ ...row, exam_id: null }));
  }
  if (error) {
    return NextResponse.json({ error: "We can't save this right now. Please try again later." }, { status: 500 });
  }
  return NextResponse.json({ submitted: true }, { status: 201 });
}

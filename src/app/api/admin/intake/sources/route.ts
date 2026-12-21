import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin } from "@/lib/auth/rbac";
import { listSourcesForChecklist, markSourceChecked } from "@/lib/intake/store";
import { intakeError } from "@/lib/intake/api";

export async function GET() {
  try {
    await assertApiAdmin();
    return NextResponse.json({ items: await listSourcesForChecklist() });
  } catch (err) {
    return intakeError(err);
  }
}

/** POST { id } — "I've looked at this portal today." */
export async function POST(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    const { id } = await req.json();
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    return NextResponse.json({ item: await markSourceChecked(String(id), admin) });
  } catch (err) {
    return intakeError(err);
  }
}

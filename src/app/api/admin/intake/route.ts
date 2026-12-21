import { NextRequest, NextResponse } from "next/server";
import { assertApiAdmin, logAuditEvent } from "@/lib/auth/rbac";
import { createIntakeCard, deleteIntakeCard, listIntakeCards, updateIntakeCard } from "@/lib/intake/store";
import { intakeError } from "@/lib/intake/api";

export async function GET() {
  try {
    await assertApiAdmin();
    return NextResponse.json({ items: await listIntakeCards() });
  } catch (err) {
    return intakeError(err);
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    if (title.length < 4) return NextResponse.json({ error: "Give the card a title, e.g. \"Kerala PSC LDC 2026\"." }, { status: 400 });
    for (const k of ["source_url", "official_pdf_url"]) {
      if (body[k] && !/^https?:\/\//i.test(String(body[k]))) {
        return NextResponse.json({ error: "Links must start with https://" }, { status: 400 });
      }
    }
    const item = await createIntakeCard({ ...body, title }, admin);
    await logAuditEvent({ admin, action: "create", entityType: "content_intake", entityId: String(item.id), summary: `Intake card: ${title}` });
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return intakeError(err);
  }
}

export async function PATCH(req: NextRequest) {
  try {
    await assertApiAdmin();
    const body = await req.json();
    if (!body.id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    const { id, ...rest } = body;
    return NextResponse.json({ item: await updateIntakeCard(String(id), rest) });
  } catch (err) {
    return intakeError(err);
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const admin = await assertApiAdmin();
    const id = req.nextUrl.searchParams.get("id");
    if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });
    await deleteIntakeCard(id);
    await logAuditEvent({ admin, action: "delete", entityType: "content_intake", entityId: id, summary: "Removed intake card" });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return intakeError(err);
  }
}

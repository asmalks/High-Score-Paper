import { NextRequest, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/env";

export async function POST(req: NextRequest) {
  if (isSupabaseConfigured()) {
    return NextResponse.json({ error: "Preview session disabled when Supabase is configured." }, { status: 404 });
  }

  const body = await req.json().catch(() => ({}));
  const role = body.role === "content_manager" ? "content_manager" : "super_admin";

  const res = NextResponse.json({ ok: true, role });
  res.cookies.set("preview_admin_role", role, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("preview_admin_role");
  return res;
}

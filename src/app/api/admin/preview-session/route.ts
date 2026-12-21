import { NextRequest, NextResponse } from "next/server";
import {
  PREVIEW_COOKIE,
  PREVIEW_SESSION_SECONDS,
  createPreviewSessionValue,
  passcodeMatches,
  previewAdminEnabled,
  previewPasscodeRequired,
} from "@/lib/auth/preview-session";
import { checkRateLimit, hashRequestIp } from "@/lib/security/request-guard";

/** Tells the login page whether preview sign-in exists here and whether it needs a passcode. */
export async function GET() {
  return NextResponse.json({ enabled: previewAdminEnabled(), passcodeRequired: previewPasscodeRequired() });
}

export async function POST(req: NextRequest) {
  if (!previewAdminEnabled()) {
    return NextResponse.json({ error: "Preview sign-in is switched off on this site." }, { status: 404 });
  }
  if (await checkRateLimit(`preview-login:${hashRequestIp(req)}`, 5, 15 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many attempts. Try again in 15 minutes." }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  if (!passcodeMatches(body.passcode)) {
    return NextResponse.json({ error: "Wrong passcode." }, { status: 401 });
  }
  const role = body.role === "content_manager" ? "content_manager" : "super_admin";

  const res = NextResponse.json({ ok: true, role });
  res.cookies.set(PREVIEW_COOKIE, createPreviewSessionValue(role), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PREVIEW_SESSION_SECONDS,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(PREVIEW_COOKIE);
  return res;
}

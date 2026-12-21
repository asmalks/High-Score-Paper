import { NextResponse } from "next/server";

/** Turn thrown errors into the JSON responses the admin screens expect. */
export function intakeError(err: unknown) {
  const msg = err instanceof Error ? err.message : "Something went wrong";
  if (msg === "UNAUTHORIZED") return NextResponse.json({ error: "Please sign in again." }, { status: 401 });
  if (msg === "FORBIDDEN") return NextResponse.json({ error: "Your role can't do this." }, { status: 403 });
  if (msg === "NOT_FOUND") return NextResponse.json({ error: "Not found." }, { status: 404 });
  return NextResponse.json({ error: msg }, { status: 400 });
}

export function canPublishRole(admin: { role: string; permissions: { can_publish: boolean } }) {
  return admin.role === "super_admin" || admin.permissions.can_publish;
}

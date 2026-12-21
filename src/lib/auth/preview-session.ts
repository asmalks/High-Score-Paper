/**
 * Preview admin sessions: used only when Supabase isn't connected.
 *
 * - On a local `next dev` they work without a passcode, for building and testing.
 * - On any production build (including Vercel previews) they need PREVIEW_ADMIN_PASSCODE.
 *   With no passcode set there, preview admin is switched off entirely.
 * - The cookie is signed (HMAC-SHA256) and expires, so it can't be typed in or edited.
 * - Once Supabase is connected, preview sessions are always off.
 */
import crypto from "crypto";
import { isSupabaseConfigured } from "@/lib/env";

export type PreviewRole = "super_admin" | "content_manager";
export const PREVIEW_COOKIE = "preview_admin_role";
export const PREVIEW_SESSION_SECONDS = 60 * 60 * 12;

function isProductionBuild(): boolean {
  return process.env.NODE_ENV === "production";
}

function passcode(): string {
  return (process.env.PREVIEW_ADMIN_PASSCODE ?? "").trim();
}

export function previewAdminEnabled(): boolean {
  if (isSupabaseConfigured()) return false;
  return !isProductionBuild() || passcode().length >= 12;
}

export function previewPasscodeRequired(): boolean {
  return passcode().length > 0 || isProductionBuild();
}

function secret(): string {
  // Local development without a passcode uses a fixed key; production always has the passcode.
  return passcode() || "hsp-local-dev-preview-only";
}

function sign(payload: string): string {
  return crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
}

export function createPreviewSessionValue(role: PreviewRole, now: number = Date.now()): string {
  const exp = Math.floor(now / 1000) + PREVIEW_SESSION_SECONDS;
  const payload = `${role}.${exp}`;
  return `${payload}.${sign(payload)}`;
}

export function readPreviewSession(value: string | undefined, now: number = Date.now()): PreviewRole | null {
  if (!value || !previewAdminEnabled()) return null;
  const parts = value.split(".");
  if (parts.length !== 3) return null;
  const [role, exp, mac] = parts;
  if (role !== "super_admin" && role !== "content_manager") return null;
  const expected = Buffer.from(sign(`${role}.${exp}`));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !crypto.timingSafeEqual(expected, given)) return null;
  if (!/^\d+$/.test(exp) || Number(exp) * 1000 < now) return null;
  return role;
}

export function passcodeMatches(input: unknown): boolean {
  if (!previewPasscodeRequired()) return true;
  const expected = passcode();
  if (!expected || typeof input !== "string") return false;
  const a = crypto.createHash("sha256").update(input).digest();
  const b = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

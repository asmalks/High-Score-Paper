import crypto from "crypto";
import type { NextRequest } from "next/server";
import { getServerEnv, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServiceClient } from "@/lib/supabase/server";

/** A short, non-reversible fingerprint of the caller's IP, used for rate limiting and abuse review. */
export function hashRequestIp(req: NextRequest): string {
  const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  return crypto.createHash("sha256").update(rawIp).digest("hex").slice(0, 24);
}

const buckets = new Map<string, number[]>();

/**
 * In-memory sliding-window limit. Only the fallback: it resets on restart and isn't
 * shared between server instances. Use checkRateLimit() in routes.
 */
export function isRateLimited(key: string, max: number, windowMs: number, now: number = Date.now()): boolean {
  const recent = (buckets.get(key) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= max) {
    buckets.set(key, recent);
    return true;
  }
  recent.push(now);
  buckets.set(key, recent);
  return false;
}

/**
 * Rate limit shared by every server instance and kept across restarts: stored in Postgres
 * (public.hit_rate_limit, migration 0012) once Supabase is connected. In preview mode, or if
 * the database call fails, it falls back to the in-memory limit rather than letting everything through.
 */
export async function checkRateLimit(key: string, max: number, windowMs: number): Promise<boolean> {
  const service = createSupabaseServiceClient();
  if (service) {
    const { data, error } = await service.rpc("hit_rate_limit", {
      p_key: key,
      p_max: max,
      p_window_seconds: Math.ceil(windowMs / 1000),
    });
    if (!error && typeof data === "boolean") return data;
  }
  return isRateLimited(key, max, windowMs);
}

export type TurnstileMode = "verify" | "skip-local" | "missing-config";

/**
 * Whether the bot check runs. It is skipped only while the site runs on preview data.
 * A site on real data (Supabase connected) without Turnstile keys refuses form submissions.
 */
export function turnstileMode(): TurnstileMode {
  if (getServerEnv().turnstileSecretKey) return "verify";
  return isSupabaseConfigured() ? "missing-config" : "skip-local";
}

/** Verifies a Cloudflare Turnstile token. A missing token always fails when the check is on. */
export async function verifyTurnstile(token: string | undefined | null): Promise<boolean> {
  const mode = turnstileMode();
  if (mode === "skip-local") return true;
  if (mode === "missing-config") {
    console.error("Form refused: Turnstile keys are not set (NEXT_PUBLIC_TURNSTILE_SITE_KEY, TURNSTILE_SECRET_KEY).");
    return false;
  }
  if (!token) return false;
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ secret: getServerEnv().turnstileSecretKey, response: token }),
    });
    const json = (await res.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}

export const BOT_CHECK_FAILED = "We couldn't confirm you're not a bot. Please reload the page and try again.";

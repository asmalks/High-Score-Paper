import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { leadSubmissionSchema } from "@/lib/validators/schemas";
import { createSupabaseServiceClient } from "@/lib/supabase/server";
import { getServerEnv, isSupabaseConfigured } from "@/lib/env";
import { getPreviewDb, persistPreviewDb, newPreviewUuid } from "@/lib/preview/local-store";

// Sliding-window rate limit per IP hash (max 6 submissions per 10 minutes)
const rateMap = new Map<string, number[]>();

function isRateLimited(ipHash: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const recent = (rateMap.get(ipHash) ?? []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 6) return true;
  recent.push(now);
  rateMap.set(ipHash, recent);
  return false;
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = leadSubmissionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Please complete all required fields." },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // 1. Honeypot spam trap
    if (input.website_hp && input.website_hp.length > 0) {
      return NextResponse.json({ submitted: true });
    }

    // 2. Rate limiting
    const rawIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const ipHash = crypto.createHash("sha256").update(rawIp).digest("hex").slice(0, 24);
    if (isRateLimited(ipHash)) {
      return NextResponse.json(
        { error: "Too many submissions from your network. Please wait a few minutes." },
        { status: 429 }
      );
    }

    const serverEnv = getServerEnv();

    // 3. Optional Turnstile verification if configured
    if (serverEnv.turnstileSecretKey && input.turnstile_token) {
      const verifyRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          secret: serverEnv.turnstileSecretKey,
          response: input.turnstile_token,
        }),
      });
      const verifyJson = await verifyRes.json();
      if (!verifyJson.success) {
        return NextResponse.json({ error: "Bot verification failed." }, { status: 400 });
      }
    }

    if (!isSupabaseConfigured()) {
      const db = getPreviewDb();
      const createdId = newPreviewUuid();
      db.leads.unshift({
        id: createdId,
        campaign_id: input.campaign_id ?? null,
        name: input.name,
        mobile_number: input.mobile_number,
        email: input.email || null,
        target_exam_text: input.target_exam_text,
        qualification: input.qualification || null,
        state_name: input.state_name || null,
        preferred_language: input.preferred_language || null,
        preparation_stage: input.preparation_stage || null,
        message: input.message || null,
        source_page: input.source_page,
        utm_campaign: input.utm_campaign || null,
        consent_given: true,
        consent_timestamp: new Date().toISOString(),
        follow_up_status: "new",
        integration_status: "not_configured",
        created_at: new Date().toISOString(),
      });
      persistPreviewDb();
      return NextResponse.json({ submitted: true, id: createdId, previewMode: true }, { status: 201 });
    }

    const serviceClient = createSupabaseServiceClient();
    if (!serviceClient) {
      return NextResponse.json(
        { error: "Lead storage is unavailable until Supabase service credentials are configured." },
        { status: 503 }
      );
    }

    let integrationStatus: "pending" | "not_configured" | "synced" | "failed" = "not_configured";

    // 4. Optional External CRM Webhook (only if configured)
    if (serverEnv.crmWebhookUrl) {
      try {
        const crmRes = await fetch(serverEnv.crmWebhookUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(serverEnv.crmWebhookSecret ? { "X-Webhook-Secret": serverEnv.crmWebhookSecret } : {}),
          },
          body: JSON.stringify({
            name: input.name,
            mobile_number: input.mobile_number,
            email: input.email || null,
            target_exam: input.target_exam_text,
            source_page: input.source_page,
            consent_given: true,
          }),
        });
        integrationStatus = crmRes.ok ? "synced" : "failed";
      } catch {
        integrationStatus = "failed";
      }
    }

    const { data: created, error } = await serviceClient
      .from("leads")
      .insert({
        campaign_id: input.campaign_id ?? null,
        name: input.name,
        mobile_number: input.mobile_number,
        email: input.email || null,
        target_exam_id: input.target_exam_id ?? null,
        target_exam_text: input.target_exam_text,
        qualification: input.qualification || null,
        state_name: input.state_name || null,
        preferred_language: input.preferred_language || null,
        preparation_stage: input.preparation_stage || null,
        message: input.message || null,
        source_page: input.source_page,
        utm_source: input.utm_source || null,
        utm_medium: input.utm_medium || null,
        utm_campaign: input.utm_campaign || null,
        consent_given: true,
        consent_timestamp: new Date().toISOString(),
        follow_up_status: "new",
        integration_status: integrationStatus,
        ip_hash: ipHash,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: "Could not store your enquiry." }, { status: 400 });
    }

    // 5. Optional Resend alert email (only when configured)
    if (serverEnv.resendApiKey && serverEnv.resendFromEmail && serverEnv.adminAlertEmail) {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serverEnv.resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: serverEnv.resendFromEmail,
          to: [serverEnv.adminAlertEmail],
          subject: `New Exam Guidance Lead: ${input.target_exam_text}`,
          text: `Name: ${input.name}\nMobile: ${input.mobile_number}\nExam: ${input.target_exam_text}\nSource: ${input.source_page}`,
        }),
      }).catch(() => undefined);
    }

    return NextResponse.json({ submitted: true, id: created?.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

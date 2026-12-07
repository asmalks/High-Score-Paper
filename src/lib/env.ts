const resolvedSiteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000");

export const publicEnv = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  siteUrl: resolvedSiteUrl.replace(/\/$/, ""),
  ga4MeasurementId: process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID ?? "",
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION ?? "",
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "",
};

export function isSupabaseConfigured(): boolean {
  return (
    Boolean(publicEnv.supabaseUrl) &&
    Boolean(publicEnv.supabaseAnonKey) &&
    !publicEnv.supabaseUrl.includes("your-project-id")
  );
}

export function getServerEnv() {
  if (typeof window !== "undefined") {
    throw new Error("getServerEnv() must only be called on the server.");
  }
  return {
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? "",
    resendApiKey: process.env.RESEND_API_KEY ?? "",
    resendFromEmail: process.env.RESEND_FROM_EMAIL ?? "",
    adminAlertEmail: process.env.ADMIN_ALERT_EMAIL ?? "",
    crmWebhookUrl: process.env.EXTERNAL_CRM_WEBHOOK_URL ?? "",
    crmWebhookSecret: process.env.EXTERNAL_CRM_WEBHOOK_SECRET ?? "",
    turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY ?? "",
    revalidationSecret: process.env.REVALIDATION_SECRET ?? "",
  };
}

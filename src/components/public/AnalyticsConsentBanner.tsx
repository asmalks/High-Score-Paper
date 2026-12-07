"use client";

import Script from "next/script";
import { useState, useEffect } from "react";

export function AnalyticsConsentBanner({ ga4Id }: { ga4Id?: string | null }) {
  const [consent, setConsent] = useState<"unknown" | "granted" | "denied">("unknown");

  useEffect(() => {
    const saved = window.localStorage.getItem("analytics_consent");
    if (saved === "granted" || saved === "denied") {
      setConsent(saved);
    }
  }, []);

  function choose(val: "granted" | "denied") {
    window.localStorage.setItem("analytics_consent", val);
    setConsent(val);
  }

  return (
    <>
      {consent === "granted" && ga4Id && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4Id)}`}
            strategy="afterInteractive"
          />
          <Script id="ga4-init" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${ga4Id}', { anonymize_ip: true });`}
          </Script>
        </>
      )}

      {consent === "unknown" && ga4Id && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:max-w-md z-50 rounded-xl border border-slate-200 bg-white shadow-lg p-4 text-xs text-slate-700 space-y-3">
          <p>
            We use privacy-safe analytics to improve exam guides and notifications. No personal phone numbers or emails are ever shared with analytics.
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => choose("denied")}
              className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => choose("granted")}
              className="rounded-lg bg-[#1e3a8a] px-3 py-1.5 font-semibold text-white hover:bg-[#1e40af] cursor-pointer"
            >
              Accept Analytics
            </button>
          </div>
        </div>
      )}
    </>
  );
}

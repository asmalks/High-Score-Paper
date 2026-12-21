"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/env";
import { BrandMark } from "@/components/public/BrandMark";
import { Lock, AlertCircle } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mfaCode, setMfaCode] = useState("");
  const [mfaFactorId, setMfaFactorId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const configured = isSupabaseConfigured();
  const [preview, setPreview] = useState<{ enabled: boolean; passcodeRequired: boolean } | null>(null);
  const [passcode, setPasscode] = useState("");

  useEffect(() => {
    if (configured) return;
    fetch("/api/admin/preview-session")
      .then((r) => r.json())
      .then(setPreview)
      .catch(() => setPreview({ enabled: false, passcodeRequired: true }));
  }, [configured]);

  async function enterPreviewMode(role: "super_admin" | "content_manager") {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/preview-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role, passcode }),
      });
      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        setError(json.error ?? "Couldn't start the preview session.");
        setLoading(false);
        return;
      }
      router.push("/admin/dashboard");
      router.refresh();
    } catch {
      setError("Network error.");
      setLoading(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!configured) {
      setError("Supabase environment variables are not configured in .env.local.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError || !data.user) {
        setError(signInError?.message || "Invalid credentials.");
        setLoading(false);
        return;
      }

      // Check MFA requirement (Super Admin TOTP)
      const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
        const { data: factors } = await supabase.auth.mfa.listFactors();
        const totp = factors?.totp?.find((f) => f.status === "verified");
        if (totp) {
          setMfaFactorId(totp.id);
          setLoading(false);
          return;
        }
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
      setLoading(false);
    }
  }

  async function handleMfaVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!mfaFactorId) return;
    setError(null);
    setLoading(true);

    try {
      const supabase = createSupabaseBrowserClient();
      const { data: challenge, error: chError } = await supabase.auth.mfa.challenge({
        factorId: mfaFactorId,
      });
      if (chError || !challenge) {
        setError(chError?.message || "Failed to initiate MFA challenge.");
        setLoading(false);
        return;
      }

      const { error: verError } = await supabase.auth.mfa.verify({
        factorId: mfaFactorId,
        challengeId: challenge.id,
        code: mfaCode.trim(),
      });

      if (verError) {
        setError(verError.message || "Invalid verification code.");
        setLoading(false);
        return;
      }

      router.push("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "MFA verification failed.");
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white border border-slate-200 shadow-sm p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-11 w-11 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
            <BrandMark className="h-6 w-7" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Admin CMS Login</h1>
            <p className="text-sm text-slate-500">Super Admin &amp; Content Manager Portal</p>
          </div>
        </div>

        {!configured && preview && !preview.enabled && (
          <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700 flex gap-2.5">
            <AlertCircle className="h-5 w-5 shrink-0 text-slate-500" />
            <div>
              <strong>Admin isn’t available on this site yet.</strong> Connect Supabase to sign in, or set
              <code className="mx-1">PREVIEW_ADMIN_PASSCODE</code> (12+ characters) on the server to try the CMS with sample data.
            </div>
          </div>
        )}

        {!configured && preview?.enabled && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-3">
            <div className="flex gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <strong>Preview mode:</strong> Supabase isn’t connected, so the CMS runs on sample data. Changes here aren’t
                saved to a real database.
              </div>
            </div>
            {preview.passcodeRequired && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold">Preview passcode</span>
                <input
                  type="password"
                  autoComplete="current-password"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-sm text-slate-900"
                />
              </label>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={loading || (preview.passcodeRequired && !passcode)}
                onClick={() => enterPreviewMode("super_admin")}
                className="rounded-lg bg-[#111315] hover:bg-[#10b981] text-white px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Enter as Super Admin
              </button>
              <button
                type="button"
                disabled={loading || (preview.passcodeRequired && !passcode)}
                onClick={() => enterPreviewMode("content_manager")}
                className="rounded-lg bg-[#111315] hover:bg-[#10b981] text-white px-3 py-2 text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Enter as Content Manager
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {!mfaFactorId ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-sm font-medium text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1e3a8a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20"
                placeholder="admin@highscorepaper.com"
              />
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-sm font-medium text-slate-700 mb-1">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#1e3a8a] focus:outline-none focus:ring-2 focus:ring-[#1e3a8a]/20"
                placeholder="••••••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white font-semibold py-2.5 text-sm transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Signing in..." : "Sign In to CMS"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleMfaVerify} className="space-y-4">
            <div className="rounded-lg bg-blue-50 border border-blue-200 p-3 text-sm text-blue-900 flex items-center gap-2">
              <Lock className="h-4 w-4 shrink-0" />
              Enter the 6-digit TOTP code from your authenticator app.
            </div>
            <div>
              <label htmlFor="mfa-code" className="block text-sm font-medium text-slate-700 mb-1">
                Authenticator Code
              </label>
              <input
                id="mfa-code"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{6}"
                required
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-center tracking-widest text-lg font-mono focus:border-[#1e3a8a] focus:outline-none"
                placeholder="000000"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#059669] hover:bg-[#047857] text-white font-semibold py-2.5 text-sm transition disabled:opacity-60 cursor-pointer"
            >
              {loading ? "Verifying..." : "Verify MFA & Continue"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

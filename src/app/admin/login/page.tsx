"use client";

import { useState } from "react";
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

  async function enterPreviewMode(role: "super_admin" | "content_manager") {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/preview-session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) {
        setError("Failed to start preview session.");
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

        {!configured && (
          <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 space-y-3">
            <div className="flex gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-amber-600" />
              <div>
                <strong>Local Preview Mode Active:</strong> Supabase is not connected yet. You can test the complete Admin CMS locally using one of the preview roles below, or connect Supabase in <code>.env.local</code>.
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={() => enterPreviewMode("super_admin")}
                className="rounded-lg bg-[#1e3a8a] hover:bg-[#1e40af] text-white px-3 py-2 text-xs font-semibold cursor-pointer"
              >
                Enter as Super Admin
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => enterPreviewMode("content_manager")}
                className="rounded-lg bg-[#059669] hover:bg-[#047857] text-white px-3 py-2 text-xs font-semibold cursor-pointer"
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

"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LoaderCircle, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function continueWithGoogle() {
    setBusy(true);
    setError("");

    try {
      const supabase = createClient();
      const requestedNext = searchParams.get("next");
      const next = requestedNext?.startsWith("/") && !requestedNext.startsWith("//")
        ? requestedNext
        : "/health-checker";

      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
        },
      });

      if (authError) throw authError;
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-in could not be started. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <a href="/" className="mb-10 inline-flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101b33] text-sm font-bold text-white">FF</span>
        <span className="text-lg font-bold tracking-[-0.04em] text-[#101b33]">Find Found<span className="text-[#315efb]">.</span></span>
      </a>

      <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-8">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff3ff] text-[#315efb]">
            <ShieldCheck size={21} />
          </div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#315efb]">YOUR PROFESSIONAL WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#101b33]">Continue to Find Found</h1>
          <p className="mt-2 text-sm leading-6 text-[#667085]">Sign in or create your account securely with Google. One step, no extra password.</p>
        </div>

        {error && <p role="alert" className="mb-4 rounded-lg bg-[#fff2f0] px-3 py-2.5 text-sm text-[#b42318]">{error}</p>}

        <button type="button" onClick={continueWithGoogle} disabled={busy} className="inline-flex w-full items-center justify-center gap-3 rounded-xl border border-[#d0d5dd] bg-white px-5 py-3.5 text-sm font-semibold text-[#344054] transition hover:bg-[#f9fafb] disabled:cursor-not-allowed disabled:opacity-60">
          {busy ? <LoaderCircle size={18} className="animate-spin" /> : <span className="text-lg font-bold text-[#4285F4]">G</span>}
          {busy ? "Connecting to Google..." : "Continue with Google"}
        </button>

        <p className="mt-6 text-center text-xs leading-5 text-[#98a2b3]">By continuing, you agree to use Find Found responsibly. Your workspace and saved reports remain private to your account.</p>
      </div>
    </div>
  );
}

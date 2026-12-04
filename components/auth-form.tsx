"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, LoaderCircle, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Mode = "login" | "signup";

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    setBusy(true);

    try {
      const supabase = createClient();

      if (mode === "signup") {
        const { data, error: authError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/health-checker`,
          },
        });

        if (authError) throw authError;

        if (data.session) {
          router.replace("/health-checker");
          router.refresh();
        } else {
          setMessage("Account created. Check your inbox for the verification link, then sign in.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (authError) throw authError;
        router.replace("/health-checker");
        router.refresh();
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="w-full max-w-md">
      <Link href="/" className="mb-10 inline-flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101b33] text-sm font-bold text-white">FF</span>
        <span className="text-lg font-bold tracking-[-0.04em] text-[#101b33]">Find Found<span className="text-[#315efb]">.</span></span>
      </Link>

      <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-7">
          <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#eff3ff] text-[#315efb]">
            <ShieldCheck size={21} />
          </div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#315efb]">YOUR PROFESSIONAL WORKSPACE</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-[-0.05em] text-[#101b33]">
            {mode === "signup" ? "Create your account" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#667085]">
            {mode === "signup" ? "Create an account to use Find Found's intelligence tools." : "Sign in to continue to your Find Found workspace."}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label htmlFor="full-name" className="text-sm font-medium text-[#344054]">Full name</label>
              <input id="full-name" autoComplete="name" required value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" className="mt-2 w-full rounded-xl border border-[#d0d5dd] px-4 py-3 text-sm outline-none focus:border-[#315efb] focus:ring-4 focus:ring-[#315efb]/10" />
            </div>
          )}
          <div>
            <label htmlFor="email" className="text-sm font-medium text-[#344054]">Email address</label>
            <input id="email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" className="mt-2 w-full rounded-xl border border-[#d0d5dd] px-4 py-3 text-sm outline-none focus:border-[#315efb] focus:ring-4 focus:ring-[#315efb]/10" />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="text-sm font-medium text-[#344054]">Password</label>
              {mode === "login" && <Link href="/forgot-password" className="text-xs font-semibold text-[#315efb] hover:underline">Forgot password?</Link>}
            </div>
            <input id="password" type="password" autoComplete={mode === "signup" ? "new-password" : "current-password"} minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 8 characters" className="mt-2 w-full rounded-xl border border-[#d0d5dd] px-4 py-3 text-sm outline-none focus:border-[#315efb] focus:ring-4 focus:ring-[#315efb]/10" />
          </div>

          {error && <p role="alert" className="rounded-lg bg-[#fff2f0] px-3 py-2.5 text-sm text-[#b42318]">{error}</p>}
          {message && <p role="status" className="rounded-lg bg-[#eff8ff] px-3 py-2.5 text-sm leading-5 text-[#175cd3]">{message}</p>}

          <button type="submit" disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#315efb] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#244bd5] disabled:cursor-not-allowed disabled:opacity-60">
            {busy ? <LoaderCircle size={17} className="animate-spin" /> : <>{mode === "signup" ? "Create account" : "Sign in"} <ArrowRight size={16} /></>}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#667085]">
          {mode === "signup" ? "Already have an account? " : "New to Find Found? "}
          <Link href={mode === "signup" ? "/login" : "/signup"} className="font-semibold text-[#315efb] hover:underline">
            {mode === "signup" ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </div>
      <p className="mt-5 text-center text-xs leading-5 text-[#98a2b3]">Your workspace and saved reports are private to your account.</p>
    </div>
  );
}

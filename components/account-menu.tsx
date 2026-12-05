"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type AccountMenuProps = {
  email: string;
  name?: string;
  avatarUrl?: string;
};

export function AccountMenu({ email, name, avatarUrl }: AccountMenuProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const label = name?.trim() || email;

  async function signOut() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) {
      setError("Could not sign out. Please try again.");
      setBusy(false);
      return;
    }
    router.replace("/login");
    router.refresh();
  }

  return (
    <div className="fixed right-5 top-5 z-50 flex items-center gap-3 rounded-xl border border-[#e6e8ee] bg-white/95 px-3 py-2 shadow-sm backdrop-blur sm:right-8">
      {avatarUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={avatarUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
      ) : (
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#eff3ff] text-xs font-bold text-[#315efb]">
          {label.slice(0, 1).toUpperCase()}
        </span>
      )}
      <div className="hidden max-w-44 sm:block">
        <p className="truncate text-xs font-semibold text-[#101b33]">{label}</p>
        <p className="truncate text-[10px] text-[#98a2b3]">{email}</p>
      </div>
      <button type="button" onClick={signOut} disabled={busy} className="rounded-lg border border-[#e6e8ee] px-3 py-2 text-xs font-semibold text-[#475467] hover:bg-[#f7f8fa] disabled:opacity-60">
        {busy ? "Signing out…" : "Log out"}
      </button>
      {error && <span role="alert" className="sr-only">{error}</span>}
    </div>
  );
}

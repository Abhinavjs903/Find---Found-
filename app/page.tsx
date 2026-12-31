import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";
import { ModuleCard } from "@/components/module-card";
import { AccountMenu } from "@/components/account-menu";
import { createClient } from "@/lib/supabase/server";
import { modules, product } from "@/lib/constants";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const name = user?.user_metadata?.full_name || user?.user_metadata?.name;
  const avatarUrl = user?.user_metadata?.avatar_url || user?.user_metadata?.picture;

  return (
    <main className="min-h-screen overflow-hidden">
      {user && <AccountMenu email={user.email ?? ""} name={name} avatarUrl={avatarUrl} />}
      <div className="shell-grid min-h-screen">
        <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8 lg:px-12">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101b33] text-sm font-bold text-white">FF</span>
            <span className="text-lg font-bold tracking-[-0.04em] text-[#101b33]">Find Found<span className="text-[#315efb]">.</span></span>
          </Link>
          <div className="hidden items-center gap-2 rounded-full border border-[#e6e8ee] bg-white/80 px-4 py-2 text-xs font-medium text-[#667085] sm:flex">
            <span className="h-2 w-2 rounded-full bg-[#19a875]" /> Professional intelligence workspace
          </div>
          {!user && <Link href="/login" className="rounded-lg bg-[#315efb] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#244bd5]">Continue with Google</Link>}
        </header>

        <section className="mx-auto max-w-7xl px-5 pb-16 pt-14 sm:px-8 sm:pt-20 lg:px-12 lg:pb-24">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#dfe6ff] bg-white/90 px-4 py-2 text-xs font-semibold text-[#315efb] shadow-sm">
              <Sparkles size={14} /> PROFILE INTELLIGENCE · PEOPLE DISCOVERY
            </div>
            <h1 className="mt-7 text-5xl font-semibold leading-[1.05] tracking-[-0.065em] text-[#101b33] sm:text-7xl">
              Find the right profile.<span className="block text-[#315efb]">Find the right people.</span>
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-7 text-[#667085] sm:text-lg sm:leading-8">{product.description}</p>
            <a href="#modules" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#101b33] px-5 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#101b33]/10 transition hover:-translate-y-0.5 hover:bg-[#1c2c4e]">
              Explore Find Found <ArrowRight size={16} />
            </a>
          </div>

          <div id="modules" className="mt-20 scroll-mt-8">
            <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <p className="text-[10px] font-bold tracking-[0.22em] text-[#315efb]">THE WORKSPACE</p>
                <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#101b33] sm:text-3xl">Two workflows. One workspace.</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-[#667085]">Start with a profile audit or prepare a structured people-search brief. Each workspace clearly shows what is available today and what is still being built.</p>
            </div>
            <div className="grid gap-5 lg:grid-cols-2">{modules.map((module) => <ModuleCard key={module.number} {...module} />)}</div>
          </div>

          <section className="mt-8 grid gap-4 rounded-[26px] border border-[#e6e8ee] bg-white/80 p-6 sm:grid-cols-3 sm:p-8">
            {[
              { icon: ShieldCheck, title: "Evidence first", text: "Separate verified information from assumptions and missing data." },
              { icon: Sparkles, title: "Purpose-built AI", text: "Independent evaluation and matching logic for each module." },
              { icon: ArrowRight, title: "Actionable output", text: "Turn profile insights and search results into clear next steps." },
            ].map((item) => (
              <div key={item.title} className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f0f3ff] text-[#315efb]"><item.icon size={19} /></span>
                <div><h3 className="text-sm font-semibold text-[#101b33]">{item.title}</h3><p className="mt-1 text-xs leading-5 text-[#667085]">{item.text}</p></div>
              </div>
            ))}
          </section>

          <footer className="mt-12 flex flex-col gap-2 border-t border-[#e6e8ee] pt-6 text-xs text-[#98a2b3] sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} Find Found. Built for better professional decisions.</span>
            <span>Profile intelligence · People discovery</span>
          </footer>
        </section>
      </div>
    </main>
  );
}

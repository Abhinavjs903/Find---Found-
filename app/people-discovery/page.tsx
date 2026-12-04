import Link from "next/link";
import { ArrowLeft, Search, Users } from "lucide-react";

export default function PeopleDiscoveryPage() {
  return (
    <main className="min-h-screen bg-[#f7f8fa] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#667085] hover:text-[#16845c]">
          <ArrowLeft size={16} /> Back to Find Found
        </Link>
        <div className="mt-12">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#16845c]">MODULE 02 · PEOPLE INTELLIGENCE</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-[#101b33]">AI People Discovery</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#667085]">
            Describe what, who and why you are searching for. Find Found will turn your brief into a structured search and a sourced, ranked shortlist.
          </p>
        </div>
        <div className="mt-9 rounded-2xl border border-[#e6e8ee] bg-white p-6">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#16845c]"><Search size={21} /></span>
            <div>
              <h2 className="font-semibold text-[#101b33]">Describe your search</h2>
              <p className="mt-1 text-xs text-[#98a2b3]">Natural-language discovery workspace · planned</p>
            </div>
          </div>
          <div className="mt-5 min-h-36 rounded-xl border border-dashed border-[#d0d5dd] bg-[#fafbfc] p-4 text-sm text-[#98a2b3]">
            Example: “Find React and Node.js interns in India with project experience who are open to remote work.”
          </div>
          <div className="mt-4 flex items-center justify-between">
            <span className="text-xs text-[#98a2b3]">Search and candidate verification are not active yet.</span>
            <span className="inline-flex items-center gap-2 rounded-xl bg-[#101b33] px-4 py-3 text-xs font-semibold text-white"><Users size={15} /> Coming next</span>
          </div>
        </div>
        <div className="mt-5 rounded-2xl border border-[#e6e8ee] bg-white p-6">
          <h2 className="font-semibold text-[#101b33]">Every match will include</h2>
          <div className="mt-4 grid gap-3 text-sm text-[#667085] sm:grid-cols-2">
            {["Compatibility with your brief", "Evidence confidence", "Public profile and source links", "Why the candidate matches", "Missing or unverified criteria", "Downloadable shortlist report"].map((item) => (
              <div key={item} className="rounded-lg bg-[#f7f8fa] px-3 py-3">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

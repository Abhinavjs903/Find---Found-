import Link from "next/link";
import { ArrowLeft, FileUp, Link2, ScanSearch } from "lucide-react";

export default function HealthCheckerPage() {
  return (
    <main className="min-h-screen bg-[#f7f8fa] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#667085] hover:text-[#315efb]">
          <ArrowLeft size={16} /> Back to Find Found
        </Link>
        <div className="mt-12">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#315efb]">MODULE 01 · PROFILE INTELLIGENCE</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-[#101b33]">LinkedIn Health Checker</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#667085]">
            Get an independent, evidence-backed review of your LinkedIn profile. Start with a public profile URL or an exported PDF.
          </p>
        </div>
        <div className="mt-9 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#edf2ff] text-[#315efb]"><Link2 size={21} /></span>
            <h2 className="mt-5 font-semibold text-[#101b33]">Use LinkedIn URL</h2>
            <p className="mt-2 text-sm leading-6 text-[#667085]">We will attempt permitted public-data retrieval. Some profiles may require a PDF or manual input.</p>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-dashed border-[#d0d5dd] px-3 py-3 text-xs text-[#98a2b3]">
              URL input will be enabled in the ingestion phase
            </div>
          </div>
          <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#16845c]"><FileUp size={21} /></span>
            <h2 className="mt-5 font-semibold text-[#101b33]">Upload profile PDF</h2>
            <p className="mt-2 text-sm leading-6 text-[#667085]">Upload a LinkedIn profile export. PDF extraction and validation will be added next.</p>
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-dashed border-[#d0d5dd] px-3 py-3 text-xs text-[#98a2b3]">
              PDF upload will be enabled in the ingestion phase
            </div>
          </div>
        </div>
        <div className="mt-5 rounded-2xl border border-[#e6e8ee] bg-white p-6">
          <div className="flex items-center gap-3">
            <ScanSearch className="text-[#315efb]" size={20} />
            <h2 className="font-semibold text-[#101b33]">What the audit will evaluate</h2>
          </div>
          <div className="mt-5 grid gap-3 text-sm text-[#667085] sm:grid-cols-2">
            {["Branding and headline", "About and positioning", "Experience and projects", "Skills and credibility", "Featured work and portfolio", "Recruiter readiness"].map((item) => (
              <div key={item} className="rounded-lg bg-[#f7f8fa] px-3 py-3">{item}</div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}

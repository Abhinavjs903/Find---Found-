"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, FileUp, Link2, ScanSearch, UploadCloud, X, ShieldCheck } from "lucide-react";

type InputMode = "url" | "pdf";

export default function HealthCheckerPage() {
  const [mode, setMode] = useState<InputMode>("url");
  const [profileUrl, setProfileUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function chooseFile(selected?: File) {
    setError("");
    setNotice("");
    if (!selected) return;
    if (selected.type !== "application/pdf" && !selected.name.toLowerCase().endsWith(".pdf")) {
      setFile(null);
      setError("Please select a PDF file.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setFile(null);
      setError("The PDF must be smaller than 10 MB.");
      return;
    }
    setFile(selected);
  }

  function handleSubmit() {
    setError("");
    setNotice("");
    if (mode === "url") {
      try {
        const parsed = new URL(profileUrl.trim());
        if (!["linkedin.com", "www.linkedin.com"].includes(parsed.hostname)) {
          setError("Enter a valid LinkedIn profile URL.");
          return;
        }
        setNotice("LinkedIn URL validated. Public profile retrieval and the audit pipeline are the next implementation step.");
      } catch {
        setError("Enter a complete LinkedIn profile URL, including https://.");
      }
      return;
    }
    if (!file) {
      setError("Choose your LinkedIn profile PDF first.");
      return;
    }
    setNotice("PDF selected and validated locally. Secure upload, text extraction and the audit pipeline are not connected yet.");
  }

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

        <section className="mt-9 rounded-2xl border border-[#e6e8ee] bg-white p-5 sm:p-7">
          <div>
            <p className="text-sm font-semibold text-[#101b33]">Choose your profile source</p>
            <p className="mt-1 text-xs text-[#667085]">Use a public URL or a LinkedIn profile PDF export.</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#f4f6fa] p-1">
            <button type="button" onClick={() => { setMode("url"); setError(""); setNotice(""); }} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${mode === "url" ? "bg-white text-[#315efb] shadow-sm" : "text-[#667085] hover:text-[#101b33]"}`}>
              <Link2 size={16} /> LinkedIn URL
            </button>
            <button type="button" onClick={() => { setMode("pdf"); setError(""); setNotice(""); }} className={`flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold transition ${mode === "pdf" ? "bg-white text-[#16845c] shadow-sm" : "text-[#667085] hover:text-[#101b33]"}`}>
              <FileUp size={16} /> Profile PDF
            </button>
          </div>

          {mode === "url" ? (
            <div className="mt-6">
              <label htmlFor="linkedin-url" className="text-sm font-medium text-[#344054]">LinkedIn profile URL</label>
              <input id="linkedin-url" type="url" value={profileUrl} onChange={(event) => { setProfileUrl(event.target.value); setError(""); setNotice(""); }} placeholder="https://www.linkedin.com/in/your-profile/" className="mt-2 w-full rounded-xl border border-[#d0d5dd] bg-white px-4 py-3.5 text-sm text-[#101b33] outline-none transition placeholder:text-[#98a2b3] focus:border-[#315efb] focus:ring-4 focus:ring-[#315efb]/10" />
              <p className="mt-2 text-xs leading-5 text-[#98a2b3]">Only public, permitted retrieval will be attempted. We will not ask for your LinkedIn password or session cookies.</p>
            </div>
          ) : (
            <div className="mt-6">
              <input ref={fileRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={(event) => chooseFile(event.target.files?.[0])} />
              {file ? (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#b7e4d1] bg-[#f2fbf6] p-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#16845c]"><FileUp size={19} /></span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#101b33]">{file.name}</p>
                      <p className="text-xs text-[#667085]">{(file.size / (1024 * 1024)).toFixed(2)} MB · PDF validated locally</p>
                    </div>
                  </div>
                  <button type="button" aria-label="Remove PDF" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; setNotice(""); }} className="rounded-lg p-2 text-[#667085] hover:bg-white"><X size={17} /></button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center rounded-xl border border-dashed border-[#b8c2d3] bg-[#fafbfc] px-5 py-9 text-center transition hover:border-[#315efb] hover:bg-[#f7f9ff]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#16845c]"><UploadCloud size={23} /></span>
                  <span className="mt-3 text-sm font-semibold text-[#101b33]">Choose a LinkedIn PDF export</span>
                  <span className="mt-1 text-xs text-[#98a2b3]">PDF only · Maximum 10 MB</span>
                </button>
              )}
              <p className="mt-2 text-xs leading-5 text-[#98a2b3]">Export your profile from LinkedIn and select the PDF here. This stage only validates the file in your browser.</p>
            </div>
          )}

          {error && <p role="alert" className="mt-4 rounded-lg bg-[#fff2f0] px-3 py-2.5 text-sm text-[#b42318]">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-lg bg-[#eff8ff] px-3 py-3 text-sm leading-6 text-[#175cd3]">{notice}</p>}

          <div className="mt-6 flex flex-col gap-3 border-t border-[#eef0f4] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-[#667085]"><ShieldCheck size={15} className="text-[#16845c]" /> Your profile data is not sent anywhere yet.</div>
            <button type="button" onClick={handleSubmit} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#315efb] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244bd5]">
              Validate input <ScanSearch size={16} />
            </button>
          </div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#e6e8ee] bg-white p-6">
          <div className="flex items-center gap-3">
            <ScanSearch className="text-[#315efb]" size={20} />
            <h2 className="font-semibold text-[#101b33]">What the audit will evaluate</h2>
          </div>
          <div className="mt-5 grid gap-3 text-sm text-[#667085] sm:grid-cols-2">
            {["Branding and headline", "About and positioning", "Experience and projects", "Skills and credibility", "Featured work and portfolio", "Recruiter readiness"].map((item) => (
              <div key={item} className="rounded-lg bg-[#f7f8fa] px-3 py-3">{item}</div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

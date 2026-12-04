"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, Search, Users, UploadCloud, FileText, X, SlidersHorizontal, ShieldCheck } from "lucide-react";

const examples = [
  "Find React and Node.js interns in India with project experience who are open to remote work.",
  "Find early-stage SaaS founders in India building in the developer tools space.",
  "Find technical community managers who can help us build college partnerships.",
];

export default function PeopleDiscoveryPage() {
  const [brief, setBrief] = useState("");
  const [location, setLocation] = useState("India");
  const [workMode, setWorkMode] = useState("Any");
  const [count, setCount] = useState("20");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  function selectFile(selected?: File) {
    setError(""); setNotice("");
    if (!selected) return;
    const ext = selected.name.slice(selected.name.lastIndexOf(".")).toLowerCase();
    if (![".pdf", ".doc", ".docx"].includes(ext)) { setError("Upload a PDF, DOC or DOCX file."); return; }
    if (selected.size > 10 * 1024 * 1024) { setError("The file must be smaller than 10 MB."); return; }
    setFile(selected);
  }

  function submitBrief() {
    setError(""); setNotice("");
    if (brief.trim().length < 30) { setError("Add a little more detail (at least 30 characters) so the search intent is clear."); return; }
    setNotice("Brief validated locally. Search planning, public-source discovery and candidate verification are not connected yet.");
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-5 py-8 sm:px-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-[#667085] hover:text-[#16845c]"><ArrowLeft size={16} /> Back to Find Found</Link>
        <header className="mt-12">
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#16845c]">MODULE 02 · PEOPLE INTELLIGENCE</p>
          <h1 className="mt-3 text-4xl font-semibold tracking-[-0.05em] text-[#101b33]">AI People Discovery</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#667085]">Describe who you need and why. Turn your brief into structured search criteria and, eventually, a sourced shortlist you can verify.</p>
        </header>

        <section className="mt-9 rounded-2xl border border-[#e6e8ee] bg-white p-5 sm:p-7">
          <div className="flex items-center gap-3"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#16845c]"><Search size={21} /></span><div><h2 className="font-semibold text-[#101b33]">Describe your search</h2><p className="mt-1 text-xs text-[#98a2b3]">Be specific about skills, experience and purpose.</p></div></div>
          <label htmlFor="search-brief" className="mt-6 block text-sm font-medium text-[#344054]">Who are you looking for?</label>
          <textarea id="search-brief" value={brief} onChange={e => {setBrief(e.target.value);setError("");setNotice("");}} placeholder="Example: Find React and Node.js interns in India with project experience who are open to remote work. Prioritise candidates who have built and deployed a full-stack project..." rows={6} className="mt-2 w-full resize-y rounded-xl border border-[#d0d5dd] bg-white px-4 py-3.5 text-sm leading-6 text-[#101b33] outline-none transition placeholder:text-[#98a2b3] focus:border-[#16845c] focus:ring-4 focus:ring-[#16845c]/10" />
          <div className="mt-3"><p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#98a2b3]">Try an example</p><div className="mt-2 flex flex-wrap gap-2">{examples.map((ex,i)=><button key={ex} type="button" onClick={()=>{setBrief(ex);setError("");setNotice("");}} className="rounded-full border border-[#e6e8ee] bg-[#fafbfc] px-3 py-2 text-xs text-[#475467] hover:border-[#16845c] hover:bg-[#f2fbf6]">{["Technical interns","Startup founders","Community partners"][i]}</button>)}</div></div>

          <div className="mt-7 border-t border-[#eef0f4] pt-6"><div className="flex items-center gap-2 text-sm font-semibold text-[#101b33]"><SlidersHorizontal size={16} className="text-[#16845c]"/> Refine your search <span className="text-xs font-normal text-[#98a2b3]">(optional)</span></div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <div><label htmlFor="location" className="text-xs font-medium text-[#667085]">Location</label><input id="location" value={location} onChange={e=>setLocation(e.target.value)} className="mt-2 w-full rounded-xl border border-[#d0d5dd] px-3 py-3 text-sm outline-none focus:border-[#16845c]"/></div>
              <div><label htmlFor="work-mode" className="text-xs font-medium text-[#667085]">Work preference</label><select id="work-mode" value={workMode} onChange={e=>setWorkMode(e.target.value)} className="mt-2 w-full rounded-xl border border-[#d0d5dd] bg-white px-3 py-3 text-sm outline-none focus:border-[#16845c]"><option>Any</option><option>Remote</option><option>On-site</option><option>Hybrid</option></select></div>
              <div><label htmlFor="result-count" className="text-xs font-medium text-[#667085]">Target shortlist size</label><select id="result-count" value={count} onChange={e=>setCount(e.target.value)} className="mt-2 w-full rounded-xl border border-[#d0d5dd] bg-white px-3 py-3 text-sm outline-none focus:border-[#16845c]"><option value="10">10 people</option><option value="20">20 people</option><option value="50">50 people</option></select></div>
            </div>
          </div>

          <div className="mt-7 border-t border-[#eef0f4] pt-6"><div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><p className="text-sm font-semibold text-[#101b33]">Add a supporting document</p><p className="mt-1 text-xs text-[#98a2b3]">Resume, job description, partnership brief or company profile · optional</p></div>
            <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={e=>selectFile(e.target.files?.[0])}/>
            {file ? <div className="flex items-center gap-2 rounded-lg bg-[#f2fbf6] px-3 py-2 text-xs text-[#16845c]"><FileText size={16}/><span className="max-w-48 truncate">{file.name}</span><button type="button" aria-label="Remove document" onClick={()=>{setFile(null);if(fileRef.current)fileRef.current.value="";}}><X size={14}/></button></div> : <button type="button" onClick={()=>fileRef.current?.click()} className="inline-flex items-center gap-2 rounded-xl border border-[#d0d5dd] px-4 py-2.5 text-xs font-semibold text-[#344054] hover:border-[#16845c]"><UploadCloud size={16}/> Attach document</button>}
          </div><p className="mt-2 text-[11px] text-[#98a2b3]">PDF, DOC or DOCX · Maximum 10 MB. File selection is local only at this stage.</p></div>

          {error && <p role="alert" className="mt-5 rounded-lg bg-[#fff2f0] px-3 py-2.5 text-sm text-[#b42318]">{error}</p>}
          {notice && <p role="status" className="mt-5 rounded-lg bg-[#eff8ff] px-3 py-3 text-sm text-[#175cd3]">{notice}</p>}
          <div className="mt-6 flex flex-col gap-3 border-t border-[#eef0f4] pt-5 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-2 text-xs text-[#667085]"><ShieldCheck size={15} className="text-[#16845c]"/> No candidate search runs until a connected service is configured.</div><button type="button" onClick={submitBrief} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#101b33] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1c2c4e]">Prepare search brief <Users size={16}/></button></div>
        </section>

        <section className="mt-5 rounded-2xl border border-[#e6e8ee] bg-white p-6"><h2 className="font-semibold text-[#101b33]">What a verified match will show</h2><div className="mt-4 grid gap-3 text-sm text-[#667085] sm:grid-cols-2">{["Compatibility with your brief","Evidence confidence (separate score)","Public profile and source links","Why the candidate matches","Missing or unverified criteria","Downloadable shortlist report"].map(item=><div key={item} className="rounded-lg bg-[#f7f8fa] px-3 py-3">{item}</div>)}</div></section>
      </div>
    </main>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FileUp, Link2, ScanSearch, UploadCloud, X, ShieldCheck, LoaderCircle, Download, Trash2 } from "lucide-react";

type InputMode = "url" | "pdf";
type Audit = {
  overall_score: number;
  confidence_level: "high" | "medium" | "low";
  score_rationale: string;
  health_distribution: { strong: number; adequate: number; weak: number; missing: number };
  dimensions: Array<{ name: string; score: number; weight: number; earned_points: number; evidence: string[]; improvements: string[] }>;
  strengths: string[];
  what_works: Array<{ title: string; detail: string }>;
  what_holds_back: Array<{ title: string; detail: string }>;
  
  recruiter_perspective: string;
  founder_perspective: string;
  recruiter_readiness: Array<{ area: string; status: "strong" | "adequate" | "weak" | "missing"; evidence: string }>;
  top_corrections: Array<{ section: string; priority: "high" | "medium" | "low"; current_content: string; recommended_content: string; reason: string; evidence_note: string }>;
  recommended_headline: string;
  about_opening_rewrite: string;
  red_flags: Array<{ severity: "high" | "medium" | "low"; issue: string; impact: string }>;
  impact_effort: Array<{ action: string; impact: "high" | "medium" | "low"; effort: "high" | "medium" | "low" }>;
  featured_order: string[];
  action_plan: {
    next_24_hours: Array<{ task: string; reason: string; priority: "high" | "medium" | "low" }>;
    next_7_days: Array<{ task: string; reason: string; priority: "high" | "medium" | "low" }>;
    next_30_days: Array<{ task: string; reason: string; priority: "high" | "medium" | "low" }>;
    next_90_days: Array<{ task: string; reason: string; priority: "high" | "medium" | "low" }>;
  };
  final_verdict: string;
  missing_information: string[];
};

type SavedReport = {
  id: string;
  title: string;
  createdAt: string;
  auditId: string;
  overallScore: number;
  audit: Audit;
};

export default function HealthCheckerPage() {
  const [mode, setMode] = useState<InputMode>("pdf");
  const [profileUrl, setProfileUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [consent, setConsent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [audit, setAudit] = useState<Audit | null>(null);
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [historyError, setHistoryError] = useState("");
  const [deletingReportId, setDeletingReportId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    async function loadSavedReports() {
      try {
        const response = await fetch("/api/health-checker/reports", {
          cache: "no-store",
        });
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.error || "Saved reports could not be loaded.");
        }

        if (active) {
          setSavedReports(Array.isArray(result.reports) ? result.reports : []);
          setHistoryError("");
        }
      } catch (err) {
        if (active) {
          setHistoryError(
            err instanceof Error ? err.message : "Saved reports could not be loaded."
          );
        }
      }
    }

    void loadSavedReports();

    return () => {
      active = false;
    };
  }, []);

  function chooseFile(selected?: File) {
    setError("");
    setNotice("");
    setAudit(null);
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

  async function handleSubmit() {
    setError("");
    setNotice("");
    setAudit(null);

    if (mode === "url") {
      setError("URL-based analysis is not connected yet. Switch to Profile PDF for the working audit flow.");
      return;
    }
    if (!file) {
      setError("Choose your LinkedIn profile PDF first.");
      return;
    }
    if (!consent) {
      setError("Please provide consent for AI processing before continuing.");
      return;
    }

    setLoading(true);
    try {
      const body = new FormData();
      body.append("file", file);
      body.append("aiConsent", "true");
      const response = await fetch("/api/health-checker/analyze", { method: "POST", body });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The audit could not be completed.");
      setAudit(result.audit as Audit);
      setNotice("Audit completed and saved. Review the evidence and recommended actions below.");

      try {
        const historyResponse = await fetch("/api/health-checker/reports", {
          cache: "no-store",
        });
        if (historyResponse.ok) {
          const historyResult = await historyResponse.json();
          setSavedReports(
            Array.isArray(historyResult.reports) ? historyResult.reports : []
          );
          setHistoryError("");
        }
      } catch {
        setHistoryError("The audit was saved, but report history could not be refreshed.");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong while running the audit.");
    } finally {
      setLoading(false);
    }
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
            Get an independent, evidence-backed review of your LinkedIn profile. Currently supports LinkedIn PDF exports. URL analysis is not connected yet.
          </p>
        </div>

        <section className="mt-9 rounded-2xl border border-[#e6e8ee] bg-white p-5 sm:p-7">
          <div>
            <p className="text-sm font-semibold text-[#101b33]">Choose your profile source</p>
            <p className="mt-1 text-xs text-[#667085]">Upload a LinkedIn profile PDF export. URL-based analysis is not available yet.</p>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2 rounded-xl bg-[#f4f6fa] p-1">
            <button type="button" disabled aria-label="LinkedIn URL analysis coming soon" className="flex cursor-not-allowed items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-medium text-[#98a2b3] opacity-70">
              <Link2 size={16} /> LinkedIn URL · Soon
            </button>
            <button type="button" onClick={() => { setMode("pdf"); setError(""); setNotice(""); setAudit(null); }} className={mode === "pdf" ? "flex items-center justify-center gap-2 rounded-lg bg-white px-3 py-3 text-sm font-semibold text-[#16845c] shadow-sm" : "flex items-center justify-center gap-2 rounded-lg px-3 py-3 text-sm font-semibold text-[#667085]"}>
              <FileUp size={16} /> Profile PDF
            </button>
          </div>

          {mode === "url" ? (
            <div className="mt-6">
              <label htmlFor="linkedin-url" className="text-sm font-medium text-[#344054]">LinkedIn profile URL</label>
              <input id="linkedin-url" type="url" value={profileUrl} onChange={(event) => { setProfileUrl(event.target.value); setError(""); }} placeholder="https://www.linkedin.com/in/your-profile/" className="mt-2 w-full rounded-xl border border-[#d0d5dd] bg-white px-4 py-3.5 text-sm text-[#101b33] outline-none focus:border-[#315efb]" />
              <p className="mt-2 text-xs leading-5 text-[#98a2b3]">URL-based analysis is not available yet. Use a LinkedIn PDF export for now.</p>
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
                  <button type="button" aria-label="Remove PDF" onClick={() => { setFile(null); setConsent(false); if (fileRef.current) fileRef.current.value = ""; setNotice(""); setAudit(null); }} className="rounded-lg p-2 text-[#667085] hover:bg-white"><X size={17} /></button>
                </div>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex w-full flex-col items-center rounded-xl border border-dashed border-[#b8c2d3] bg-[#fafbfc] px-5 py-9 text-center hover:border-[#315efb]">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#eaf8f1] text-[#16845c]"><UploadCloud size={23} /></span>
                  <span className="mt-3 text-sm font-semibold text-[#101b33]">Choose a LinkedIn PDF export</span>
                  <span className="mt-1 text-xs text-[#98a2b3]">PDF only · Maximum 10 MB</span>
                </button>
              )}
              <p className="mt-2 text-xs leading-5 text-[#98a2b3]">Export your profile from LinkedIn and select the PDF here. Text-based PDFs up to 20 pages are supported; scanned PDFs are not supported yet.</p>
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-[#e6e8ee] bg-[#fafbfc] p-4 text-xs leading-5 text-[#475467]">
                <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-[#315efb]" />
                <span>I consent to sending the extracted text of this LinkedIn PDF to Google Gemini for AI analysis. I understand that Gemini free-tier data handling is governed by Google’s terms and may be used to improve its products. I will not upload sensitive personal information.</span>
              </label>
            </div>
          )}

          {error && <p role="alert" className="mt-4 rounded-lg bg-[#fff2f0] px-3 py-2.5 text-sm text-[#b42318]">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-lg bg-[#eff8ff] px-3 py-3 text-sm leading-6 text-[#175cd3]">{notice}</p>}

          <div className="mt-6 flex flex-col gap-3 border-t border-[#eef0f4] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs text-[#667085]"><ShieldCheck size={15} className="text-[#16845c]" /> PDF text is sent only after your consent.</div>
            <button type="button" onClick={handleSubmit} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#315efb] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#244bd5] disabled:cursor-not-allowed disabled:opacity-60">
              {loading ? "Running audit..." : "Run profile audit"} {loading ? <LoaderCircle size={16} className="animate-spin" /> : <ScanSearch size={16} />}
            </button>
          </div>
        </section>

        <section className="mt-6 rounded-2xl border border-[#e6e8ee] bg-white p-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-[#101b33]">Saved audit reports</h2>
              <p className="mt-1 text-xs text-[#667085]">Your latest 25 saved profile audits.</p>
            </div>
            <span className="rounded-full bg-[#f2f4f7] px-3 py-1 text-xs font-semibold text-[#475467]">
              {savedReports.length}
            </span>
          </div>
          {historyError && (
            <p role="alert" className="mt-4 text-sm text-[#b42318]">{historyError}</p>
          )}
          {!historyError && savedReports.length === 0 ? (
            <p className="mt-4 text-sm text-[#667085]">No saved audits yet. Your completed audits will appear here.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#eef0f4]">
              {savedReports.map((report) => (
                <div key={report.id} className="flex items-center gap-3 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      setAudit(report.audit);
                      setError("");
                      setNotice("Saved report opened from your history.");
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="flex min-w-0 flex-1 items-center justify-between gap-4 text-left hover:bg-[#fafbfc]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold text-[#101b33]">{report.title}</span>
                      <span className="mt-1 block text-xs text-[#667085]">{new Date(report.createdAt).toLocaleString()}</span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold text-[#315efb]">{report.overallScore}/100</span>
                  </button>
                  <button
                    type="button"
                    disabled={deletingReportId === report.id}
                    aria-label={`Delete ${report.title}`}
                    title="Remove from history"
                    onClick={async () => {
                      if (!window.confirm("Remove this report from your history? The underlying audit record will remain stored.")) return;
                      setDeletingReportId(report.id);
                      setHistoryError("");
                      try {
                        const deleteResponse = await fetch("/api/health-checker/reports", {
                          method: "DELETE",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ reportId: report.id }),
                        });
                        const deleteResult = await deleteResponse.json();
                        if (!deleteResponse.ok) throw new Error(deleteResult.error || "Report could not be deleted.");
                        setSavedReports((current) => current.filter((item) => item.id !== report.id));
                        if (audit === report.audit) setAudit(null);
                        setNotice("Report removed from history. The audit record remains stored.");
                      } catch (err) {
                        setHistoryError(err instanceof Error ? err.message : "Report could not be deleted.");
                      } finally {
                        setDeletingReportId(null);
                      }
                    }}
                    className="rounded-lg p-2 text-[#667085] hover:bg-[#fff2f0] hover:text-[#b42318] disabled:opacity-50"
                  >
                    {deletingReportId === report.id ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {audit && (
          <section id="audit-report" className="mt-6 space-y-5">
            <div className="no-print flex justify-end">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-[#315efb] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#244bd5]">
                <Download size={16} /> Export report as PDF
              </button>
            </div>
            <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#667085]">Overall profile score</p>
              <div className="mt-2 flex items-end gap-2"><span className="text-5xl font-semibold tracking-tight text-[#101b33]">{audit.overall_score}</span><span className="pb-1 text-sm text-[#667085]">/ 100</span></div>
              <p className="mt-3 text-sm leading-6 text-[#475467]">{audit.score_rationale}</p>
              <p className="mt-4 text-sm leading-6 text-[#475467]"><strong>Recruiter perspective:</strong> {audit.recruiter_perspective}</p>
            </div>

            <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
              <h2 className="text-lg font-semibold text-[#101b33]">Section-by-section review</h2>
              <div className="mt-4 space-y-4">
                {audit.dimensions.map((item, index) => (
                  <div key={item.name + index} className="border-t border-[#eef0f4] pt-4">
                    <div className="flex items-center justify-between gap-3"><h3 className="text-sm font-semibold text-[#101b33]">{item.name}</h3><span className="text-sm font-semibold text-[#315efb]">{item.score}/100</span></div>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#667085]">Evidence found</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#475467]">{item.evidence.map((entry, i) => <li key={i}>{entry}</li>)}</ul>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[#667085]">Improvements</p>
                    <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-[#475467]">{item.improvements.map((entry, i) => <li key={i}>{entry}</li>)}</ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
                <h2 className="font-semibold text-[#101b33]">Strengths</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#475467]">{audit.strengths.map((entry, i) => <li key={i}>{entry}</li>)}</ul>
              </div>
              <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
                <h2 className="font-semibold text-[#101b33]">Missing information</h2>
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-[#475467]">{audit.missing_information.map((entry, i) => <li key={i}>{entry}</li>)}</ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e6e8ee] bg-white p-6">
              <h2 className="font-semibold text-[#101b33]">7-day action plan</h2>
              <div className="mt-4 space-y-3">
                {audit.action_plan.next_7_days.map((item, i) => (
                  <div key={i} className="rounded-xl bg-[#f7f8fa] p-4">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#315efb]">{item.priority} priority</span>
                    <p className="mt-1 text-sm font-semibold text-[#101b33]">{item.task}</p>
                    <p className="mt-1 text-sm text-[#667085]">{item.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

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
      <style jsx global>{`\n        @media print {\n          @page { size: A4; margin: 14mm; }\n          body * { visibility: hidden !important; }\n          #audit-report, #audit-report * { visibility: visible !important; }\n          #audit-report { position: absolute; inset: 0; width: 100%; margin: 0 !important; }\n          #audit-report .no-print { display: none !important; }\n          #audit-report > div { break-inside: avoid; box-shadow: none !important; }\n        }\n      `}</style>
    </main>
  );
}

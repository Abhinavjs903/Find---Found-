import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to view your saved reports." },
      { status: 401 }
    );
  }

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, title, report_type, created_at, audit_id, linkedin_audits!reports_audit_id_fkey(id, overall_score, audit_result)"
    )
    .eq("report_type", "linkedin_audit")
    .not("audit_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(25);

  if (error) {
    console.error("Failed to load LinkedIn audit reports:", error);
    return NextResponse.json(
      { error: "Saved reports could not be loaded. Please try again." },
      { status: 500 }
    );
  }

  const reports = (data ?? []).flatMap((row) => {
    const relatedAudit = row.linkedin_audits;
    const auditRecord = Array.isArray(relatedAudit)
      ? relatedAudit[0]
      : relatedAudit;

    if (!auditRecord?.audit_result) return [];

    return [
      {
        id: row.id,
        title: row.title,
        createdAt: row.created_at,
        auditId: row.audit_id,
        overallScore: auditRecord.overall_score,
        audit: auditRecord.audit_result,
      },
    ];
  });

  return NextResponse.json({ reports });
}

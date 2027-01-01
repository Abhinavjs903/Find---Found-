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


export async function DELETE(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json(
      { error: "Please sign in to delete saved reports." },
      { status: 401 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid delete request." }, { status: 400 });
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("reportId" in body) ||
    typeof body.reportId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.reportId)
  ) {
    return NextResponse.json({ error: "A valid report ID is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("reports")
    .delete()
    .eq("id", body.reportId)
    .eq("report_type", "linkedin_audit")
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Failed to delete LinkedIn audit report:", error);
    return NextResponse.json(
      { error: "Saved report could not be deleted. Please try again." },
      { status: 500 }
    );
  }

  if (!data) {
    return NextResponse.json(
      { error: "Report not found or you do not have permission to delete it." },
      { status: 404 }
    );
  }

  return NextResponse.json({ success: true, reportId: data.id });
}

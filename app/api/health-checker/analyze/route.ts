import { NextResponse } from "next/server";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { createClient } from "@/lib/supabase/server";
import { analyzeLinkedInProfile } from "@/lib/ai/gemini";

export const runtime = "nodejs";
export const maxDuration = 120;

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_PAGES = 20;
const MAX_TEXT_LENGTH = 40_000;

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user }, error: authError } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Please sign in before running an audit." }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "Invalid form submission." }, { status: 400 });
  }

  const file = formData.get("file");
  const consent = formData.get("aiConsent");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a PDF file first." }, { status: 400 });
  }
  if (consent !== "true") {
    return NextResponse.json({ error: "Please confirm that you consent to AI processing before continuing." }, { status: 400 });
  }
  if (file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: "The PDF must be between 1 byte and 10 MB." }, { status: 400 });
  }
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    return NextResponse.json({ error: "Only PDF files are supported." }, { status: 400 });
  }

  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const signature = new TextDecoder().decode(bytes.slice(0, 5));
    if (signature !== "%PDF-") {
      return NextResponse.json({ error: "The selected file is not a valid PDF." }, { status: 400 });
    }

    const pdf = await getDocument({
      data: bytes,
      useSystemFonts: true,

      disableFontFace: true,
    }).promise;

    const pageCount = pdf.numPages;
    if (pageCount > MAX_PAGES) {
      await pdf.destroy();
      return NextResponse.json({ error: `PDFs are limited to ${MAX_PAGES} pages for this free-tier audit.` }, { status: 400 });
    }

    const textParts: string[] = [];
    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const pageText = content.items
        .map((item) => "str" in item ? item.str : "")
        .join(" ");
      textParts.push(pageText);
    }
    await pdf.destroy();

    const profileText = textParts.join("\n").replace(/\s+/g, " ").trim();
    if (profileText.length < 100) {
      return NextResponse.json({
        error: "Very little selectable text was found. This may be a scanned PDF; OCR support is not available yet. Export a text-based LinkedIn PDF and retry.",
      }, { status: 422 });
    }

    const audit = await analyzeLinkedInProfile(
      profileText.slice(0, MAX_TEXT_LENGTH)
    );

    // Save the complete audit and create its report entry.
    const { data: auditId, error: saveError } = await supabase.rpc(
      "create_linkedin_audit_report",
      {
        p_audit_result: audit,
        p_overall_score: audit.overall_score,
      }
    );

    if (saveError || !auditId) {
      console.error("Failed to save LinkedIn audit:", saveError);

      return NextResponse.json(
        { error: "The audit was generated but could not be saved. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      audit,
      auditId,
      meta: {
        pages: pageCount,
        extractedCharacters: Math.min(profileText.length, MAX_TEXT_LENGTH),
        truncated: profileText.length > MAX_TEXT_LENGTH,
        source: "linkedin_pdf",
      },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The PDF could not be analyzed.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

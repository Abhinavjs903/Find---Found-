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
      isEvalSupported: false,
      disableFontFace: true,
    }).promise;

    if (pdf.numPages > MAX_PAGES) {
      await pdf.destroy();
      return NextResponse.json({ error: `PDFs are limited to ${MAX_PAGES} pages for this free-tier audit.` }, { status: 400 });
    }

    const textParts: string[] = [];
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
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

    const audit = await analyzeLinkedInProfile(profileText.slice(0, MAX_TEXT_LENGTH));
    return NextResponse.json({
      audit,
      meta: {
        pages: pdf.numPages,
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

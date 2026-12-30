# Find Found — Product Requirements

## Product

Find Found is a professional-intelligence workspace with two independent modules.

## Module 01: LinkedIn Health Checker

### Implemented
- Google OAuth authentication through Supabase.
- Upload of a LinkedIn PDF export.
- PDF signature validation, 10 MB upload limit, 20-page limit, and selectable-text extraction.
- Explicit consent before sending extracted text to Google Gemini.
- Structured AI audit response with score, evidence, section findings, corrections, and action plans.

### Not implemented
- Public LinkedIn URL ingestion.
- OCR for scanned PDFs.
- Persistent report history and private file storage.
- Downloadable PDF reports and deletion controls.

## Module 02: AI People Discovery

### Implemented
- Natural-language brief input and example prompts.
- Location, work-mode, and target shortlist-size fields.
- Optional local document selection and basic client-side validation.

### Not implemented
- Intent parsing and query generation.
- Public-source discovery and candidate extraction.
- Deduplication, evidence verification, or candidate compatibility scoring.
- Persistent shortlists and PDF export.

The module must not imply that a candidate search has run until these services are connected.

## Architecture

- Next.js App Router and TypeScript.
- Tailwind CSS.
- Supabase Auth for Google OAuth.
- Google Gemini API for Health Checker analysis.
- PDF.js for PDF text extraction.
- Future shared persistence should use PostgreSQL with row-level security and private Storage.

## Trust, safety, and privacy

- Never request LinkedIn passwords, session cookies, or authentication tokens.
- Do not bypass access controls or rely on unauthorized scraping.
- Do not fabricate employment, skills, metrics, contact details, or candidate attributes.
- Label direct observations, inference, and unavailable information separately.
- Keep uploaded profile files private and provide deletion controls before enabling persistent uploads.
- Enforce user-level authorization on every private record and file.
- Add server-side rate limiting and abuse protection before public production use.

## Release gates

1. Fix and test the Health Checker response contract.
2. Complete authenticated report persistence with user-level authorization.
3. Add export and deletion workflows.
4. Implement People Discovery using permitted, documented public data sources.
5. Add automated tests, rate limiting, monitoring, and deployment checks.
6. Complete a privacy and security review before production launch.

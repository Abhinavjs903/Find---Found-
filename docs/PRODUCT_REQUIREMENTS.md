# Find Found — Product Requirements

## Product

Find Found is a professional-intelligence workspace with two independent modules.

## Module 01: LinkedIn Health Checker

### Implemented

- Google OAuth authentication through Supabase.
- Upload of a LinkedIn PDF export.
- PDF signature validation, 10 MB upload limit, 20-page limit and selectable-text extraction.
- Explicit consent before sending extracted profile text (up to 40,000 characters) to Google Gemini.
- Structured AI audit response with score, evidence, section findings, corrections and action plans.
- Authenticated report-history API backed by Supabase.
- Authenticated report-history entry deletion endpoint.
- UI to reopen recent saved reports and remove entries from history.

### Not implemented or not fully integrated

- Public LinkedIn URL ingestion.
- OCR for scanned PDFs.
- Dedicated downloadable PDF export in the user flow. The current control invokes browser printing; PDF renderer components are present but not wired to the export action.
- Permanent deletion of the underlying audit record and associated data when a user removes a report-history entry.
- Automated end-to-end tests, server-side rate limiting and production observability.

## Module 02: AI People Discovery

### Implemented

- Natural-language brief input and example prompts.
- Location, work-mode and target shortlist-size fields.
- Optional local document selection and client-side validation.
- Clear notice that the brief is validated locally and no external search is performed.

### Not implemented

- Intent parsing and query generation.
- Public-source discovery and candidate extraction.
- Supporting-document parsing.
- Deduplication, evidence verification or candidate compatibility scoring.
- Persistent shortlists and PDF export.

The module must not imply that a candidate search has run until these services are connected.

## Architecture

- Next.js App Router and TypeScript.
- Tailwind CSS.
- Supabase Auth for Google OAuth and Supabase database access.
- Google Gemini API for Health Checker analysis.
- PDF.js for PDF text extraction.
- `@react-pdf/renderer` for PDF document components.
- Future private file storage should use private Supabase Storage buckets with user-scoped access policies.

## Trust, safety and privacy

- Never request LinkedIn passwords, session cookies or authentication tokens.
- Do not bypass access controls or rely on unauthorized scraping.
- Do not fabricate employment, skills, metrics, contact details or candidate attributes.
- Label direct observations, inference and unavailable information separately.
- Keep uploaded profile files private and provide clear retention and deletion controls before persistent uploads.
- Enforce user-level authorization on every private record and file; verify database RLS policies with cross-user tests.
- Distinguish removal from report history from permanent erasure of the underlying audit record.
- Add server-side rate limiting and abuse protection before public production use.

## Release gates

1. Test the Health Checker response contract and malformed-input handling.
2. Verify authenticated report persistence and user-level authorization with automated cross-user tests.
3. Integrate dedicated PDF export and test generated files.
4. Define and implement permanent data-erasure and retention behavior.
5. Implement People Discovery using permitted, documented public data sources.
6. Add automated tests, rate limiting, monitoring and deployment checks.
7. Complete a privacy and security review before production launch.

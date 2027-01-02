# Find Found

Find Found is an AI-assisted professional intelligence workspace with two independent workflows.

## Modules

### 1. LinkedIn Health Checker — working MVP

- Google OAuth authentication through Supabase.
- Accepts text-based LinkedIn profile PDF exports (maximum 10 MB and 20 pages).
- Extracts selectable PDF text and requires explicit consent before sending up to 40,000 characters to Google Gemini.
- Produces an evidence-led audit with an overall score, section-level evidence, recruiter perspective, corrections and a prioritised action plan.
- Saves completed audit results and report-history entries in Supabase.
- Lets signed-in users reopen recent reports and remove report entries from their history.

**Current limitations**

- LinkedIn URL ingestion and OCR for scanned PDFs are not implemented.
- The current export control opens the browser print dialog; a dedicated downloadable PDF export is not yet wired into the user flow.
- Removing a report from history deletes the report entry, not the underlying audit record. This distinction is shown in the UI.
- Production rate limiting, abuse protection and end-to-end security verification remain release requirements.

### 2. AI People Discovery — prototype

- Collects a natural-language search brief, location, work preference and target shortlist size.
- Offers example briefs and optional local document selection.
- Performs client-side brief validation only.

**Current limitations**

It does not yet search external sources, process the supporting document, verify candidates, calculate compatibility, save shortlists or export results. Do not treat the validation notice as a completed candidate search.

## Technology

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Supabase Auth and PostgreSQL
- Google Gemini API
- PDF.js for text extraction
- `@react-pdf/renderer` for PDF document components (dedicated export integration remains pending)

## Local development

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a local environment file:

   ```bash
   cp .env.example .env.local
   ```

3. Configure the required environment variables:

   | Variable | Purpose |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase publishable/anon key |
   | `GEMINI_API_KEY` | Server-side Google Gemini API key |
   | `GEMINI_MODEL` | Optional Gemini model override |
   | `GEMINI_FALLBACK_MODEL` | Optional fallback model override |

4. In Supabase, enable Google as an OAuth provider and add the local and deployed callback URLs:
   `http://localhost:3000/auth/callback` and `https://YOUR_DOMAIN/auth/callback`.

5. Start the development server:

   ```bash
   npm run dev
   ```

## Quality checks

Run before submitting changes:

```bash
npm run lint
npm run typecheck
npm run build
```

The functional test plan in [docs/QA_FUNCTIONAL_TEST_PLAN.md](docs/QA_FUNCTIONAL_TEST_PLAN.md) is a manual checklist, not proof that the tests have passed.

## Privacy and responsible use

- Never provide LinkedIn passwords, session cookies or authentication tokens.
- The Health Checker sends extracted profile text to Gemini only after explicit consent.
- Do not use the tool to infer protected traits or fabricate profile claims.
- Treat People Discovery as a local brief-preparation prototype until permitted data sources and verification are implemented.
- Report-history removal is not the same as erasing the underlying audit data; see the in-app confirmation text.
- Verify database row-level security, retention and deletion policies before production use.

## Project status

Find Found is an early-stage MVP, not a production-ready SaaS. The Health Checker has authenticated audit persistence and report-history controls. Dedicated PDF export, permanent data-erasure workflows, People Discovery integrations, automated tests, rate limiting, observability and a production security review remain outstanding.

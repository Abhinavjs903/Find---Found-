# Find Found

Find Found is an AI-assisted professional intelligence workspace with two distinct workflows.

## Modules

### 1. LinkedIn Health Checker — working MVP
Upload a text-based LinkedIn profile PDF (up to 10 MB and 20 pages) to receive an evidence-led review powered by Google Gemini. The report includes a profile score, section-level evidence and improvements, recruiter perspective, and a prioritized action plan.

**Current limitations:** LinkedIn URL ingestion, scanned-PDF OCR, report persistence, and PDF export are not implemented. You must sign in with Google and explicitly consent before extracted profile text is sent to Gemini.

### 2. AI People Discovery — prototype
Prepare and refine a natural-language people-search brief with location, work-mode, target shortlist size, and an optional supporting document.

**Current limitation:** This module does not yet search external sources, verify candidates, calculate compatibility, save results, or generate a shortlist. The current action only validates the brief locally.

## Technology

- Next.js 16 App Router and React 19
- TypeScript
- Tailwind CSS 4
- Supabase Auth (Google OAuth)
- Google Gemini API
- PDF.js for text extraction from LinkedIn PDF exports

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

4. In Supabase, enable Google as an OAuth provider and add your local and deployed callback URLs:
   `http://localhost:3000/auth/callback` and `https://YOUR_DOMAIN/auth/callback`.

5. Run the app:

   ```bash
   npm run dev
   ```

## Quality checks

```bash
npm run lint
npm run typecheck
npm run build
```

## Privacy and responsible use

- Never provide LinkedIn passwords, session cookies, or authentication tokens.
- The Health Checker processes the extracted PDF text with Gemini only after explicit consent.
- Do not use the tool to infer protected traits or fabricate profile claims.
- People Discovery is not currently connected to a candidate-search provider; do not treat its prototype output as a candidate result.

## Project status

This repository contains an early-stage MVP, not a production-ready SaaS. Persistence, report history, deletion controls, rate limiting, observability, and a functional People Discovery pipeline remain future work. See [Product Requirements](docs/PRODUCT_REQUIREMENTS.md).

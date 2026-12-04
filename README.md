# Find Found

AI-powered LinkedIn intelligence platform with two independent modules:

1. **LinkedIn Health Checker** — evaluate a LinkedIn profile using a URL, PDF export, or manual input; produce evidence-backed scores and an improvement report.
2. **People Discovery** — translate a natural-language brief into a structured search, discover publicly accessible professional profiles, score compatibility, and export a sourced shortlist.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase (planned: Auth, PostgreSQL, private Storage)

## Product principles

- Separate scoring and processing pipelines for the two modules.
- Shared authentication, workspace, storage, and report infrastructure.
- No LinkedIn passwords, session cookies, or unauthorized scraping.
- Distinguish observed evidence, inference, and unavailable information.
- Never fabricate profile details, metrics, or contact information.

## Development status

Initial project scaffold is being established. See `docs/PRODUCT_REQUIREMENTS.md` for the MVP scope and architecture.

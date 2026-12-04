# Find Found — Product Requirements

## Product
Find Found is one platform with two independent professional-intelligence modules.

### Module 01: LinkedIn Health Checker
- Inputs: public LinkedIn profile URL, LinkedIn PDF export, or manual profile data.
- Output: evidence-backed health score, completeness and confidence indicators, section findings, prioritized corrections, executive PDF, detailed audit.
- Evaluation dimensions: branding, headline, about, experience, projects, skills, achievements, featured/portfolio, activity/networking, recruiter readiness.
- URL retrieval is best-effort and must use permitted public access. If retrieval fails, request a PDF or manual input.

### Module 02: AI People Discovery
- Input: natural-language brief describing what/who/why, optional resume or organization brief.
- Workflow: intent parsing, query generation, public-source search, candidate extraction, deduplication, evidence verification, compatibility scoring, shortlist.
- Output: ranked candidate list and PDF report with public profile links, match explanations, evidence confidence and missing information.
- Compatibility and evidence confidence are separate metrics.

## Architecture
- Next.js App Router + TypeScript.
- Tailwind CSS.
- Supabase planned for authentication, PostgreSQL and private file storage.
- Shared workspace, account, file and report infrastructure.
- Independent Health Checker and People Discovery pipelines and scoring systems.

## Trust and safety requirements
- Never request LinkedIn passwords, session cookies or authentication tokens.
- Do not bypass access controls or rely on unauthorized scraping.
- Do not fabricate employment, skills, metrics, contact details or candidate attributes.
- Label direct observations, inferences and unavailable information.
- Keep uploaded profile files private and provide deletion controls.
- Enforce user-level authorization on all private records and files.

## MVP sequence
1. Shared app shell and module workspaces.
2. Health Checker profile ingestion.
3. Health Checker audit and deterministic weighted scoring.
4. Health Checker dashboard and PDF reports.
5. People Discovery intent parsing and search.
6. Candidate verification and compatibility scoring.
7. Discovery shortlist and PDF reports.

# Functional Test Plan — Find Found

**Scope:** Current implementation on the `main` branch.  
**Purpose:** Verify implemented user journeys and separate working behavior from prototype or unsupported behavior.

> This is a manual test plan, not evidence that the tests have passed. Record actual results while testing. Use a test account and a synthetic or redacted LinkedIn PDF; do not upload sensitive personal data.

## Before testing

- [ ] Pull the latest `main` branch.
- [ ] Configure valid Supabase URL and anon key in `.env.local`.
- [ ] Configure Google OAuth in Supabase and allow the app callback URL: `http://localhost:3000/auth/callback`.
- [ ] Configure a valid Gemini API key and model.
- [ ] Start the app with `npm run dev`.
- [ ] Prepare a text-based LinkedIn PDF with fewer than 20 pages, a scanned/image-only PDF, a malformed PDF renamed to `.pdf`, and a file larger than 10 MB.
- [ ] Use a separate browser session or private window to test logged-out behavior.

## A. Authentication and access control

| ID | Test | Steps | Expected result | Result |
| --- | --- | --- | --- | --- |
| AUTH-01 | Landing page while logged out | Open `/`. | Landing page loads; sign-in entry point is visible. | Not run |
| AUTH-02 | Google sign-in | Select Continue with Google and complete provider consent. | User returns through `/auth/callback` and reaches the requested/default protected page. | Not run |
| AUTH-03 | Session persistence | Refresh a protected page after sign-in. | Session remains valid; no unexpected redirect to login. | Not run |
| AUTH-04 | Sign out | Use account menu sign-out. | Session ends and protected pages require authentication again. | Not run |
| AUTH-05 | Protected route while logged out | In a logged-out session, open `/health-checker` and `/people-discovery` directly. | User is redirected to sign-in or otherwise denied access. | Not run |
| AUTH-06 | Unauthenticated API request | Send a POST to `/api/health-checker/analyze` without a valid session. | API returns HTTP 401 with a sign-in error. | Not run |

## B. LinkedIn Health Checker

| ID | Test | Steps | Expected result | Result |
| --- | --- | --- | --- | --- |
| HC-01 | Module loads | Sign in and open `/health-checker`. | Upload interface and PDF mode render without console errors. | Not run |
| HC-02 | URL mode limitation | Inspect the source selector. | URL analysis is clearly marked unavailable; no audit is claimed. | Not run |
| HC-03 | Valid PDF without consent | Select a valid PDF and leave consent unchecked; run audit. | Clear consent error; no analysis request is sent. | Not run |
| HC-04 | Valid PDF with consent | Select a text-based LinkedIn PDF within size/page limits, check consent and run audit. | Loading state appears; successful response renders score, evidence and recommendations; report is saved. | Not run |
| HC-05 | No file selected | Run without choosing a file. | Clear file-required error. | Not run |
| HC-06 | Wrong file type | Try selecting a non-PDF file. | UI rejects it and shows a PDF-only error. | Not run |
| HC-07 | File over 10 MB | Select a file larger than 10 MB. | UI rejects it; API also enforces the 10 MB limit if called directly. | Not run |
| HC-08 | Invalid PDF bytes | Rename a non-PDF file to end in `.pdf` and submit. | API rejects it as an invalid PDF; no successful audit is shown. | Not run |
| HC-09 | More than 20 pages | Submit a valid PDF with 21 or more pages. | API returns a clear page-limit error. | Not run |
| HC-10 | Scanned/image-only PDF | Submit a scanned PDF with little or no selectable text. | API returns HTTP 422 with an OCR-not-supported explanation. | Not run |
| HC-11 | Gemini/API failure | Temporarily use an invalid Gemini key in a local test environment and submit a valid PDF. | UI shows an understandable failure; loading state ends; no fake report appears. | Not run |
| HC-12 | Remove selected PDF | Select a file, remove it and inspect the form. | File is cleared and consent is reset. | Not run |
| HC-13 | Retry after failure | Trigger a recoverable failure, then select a valid PDF and retry. | User can retry; stale error/result does not remain. | Not run |
| HC-14 | Load report history | Sign in with a user who has saved reports and open the module. | Latest 25 report entries load; empty state appears when none exist. | Not run |
| HC-15 | Reopen saved report | Select a report in history. | Its saved audit data is rendered without another Gemini request. | Not run |
| HC-16 | Remove history entry | Remove a report and confirm the dialog. | Entry disappears from history; UI explains that underlying audit data remains stored. | Not run |
| HC-17 | Cancel history removal | Start removal and cancel the confirmation dialog. | No delete request is made and the entry remains visible. | Not run |
| HC-18 | Unauthenticated report history | Request GET and DELETE on `/api/health-checker/reports` without a valid session. | Both return HTTP 401. | Not run |
| HC-19 | Invalid report ID | Send DELETE with malformed JSON or an invalid UUID. | API returns HTTP 400. | Not run |
| HC-20 | Cross-user report access | Sign in as a second test user and attempt to read/delete the first user's report ID. | No other user's data is returned or modified. Verify database RLS as well as API behavior. | Not run |
| HC-21 | Export current report | Select Export report as PDF. | Browser print dialog opens; user can choose Save as PDF. This is browser printing, not a dedicated generated PDF download. | Not run |

**Health Checker constraints:** PDF only; 10 MB maximum; 20-page maximum; extracted text shorter than 100 characters is rejected; at most 40,000 characters are sent to the Gemini analysis function. Scanned PDF OCR and LinkedIn URL ingestion are not implemented.

**Data deletion note:** Removing a report-history entry is not permanent erasure of the linked audit record. A separate retention and erasure workflow remains to be implemented.

## C. AI People Discovery prototype

| ID | Test | Steps | Expected result | Result |
| --- | --- | --- | --- | --- |
| PD-01 | Module loads | Sign in and open `/people-discovery`. | Brief form, filters, examples and supporting-document control render. | Not run |
| PD-02 | Short brief | Enter fewer than 30 non-whitespace characters and prepare the brief. | Validation error asks for more detail. | Not run |
| PD-03 | Valid brief | Enter at least 30 characters and prepare the brief. | Local validation notice appears; no external search or candidate results are claimed. | Not run |
| PD-04 | Example brief | Select an example chip. | Example text is inserted and can be edited. | Not run |
| PD-05 | Filter inputs | Change location, work preference and shortlist size. | Inputs accept and display selected values. | Not run |
| PD-06 | Supporting document type | Try an unsupported extension. | File is rejected with a supported-format message. | Not run |
| PD-07 | Supporting document size | Select a file larger than 10 MB. | File is rejected with a size-limit message. | Not run |
| PD-08 | Supporting document removal | Select a supported file and remove it. | Selected file is cleared. | Not run |
| PD-09 | No false search result | Submit a valid brief. | UI explicitly says validation is local; no candidates, scores or sourced matches are fabricated. | Not run |

**People Discovery limitation:** Current implementation validates the brief locally only. It does not call a search provider, process the supporting document, verify candidates, calculate match scores, save shortlists or export results.

## D. Final regression and evidence

- [ ] Check browser console and terminal for runtime errors during the above flows.
- [ ] Confirm loading indicators stop after both success and failure.
- [ ] Confirm errors are visible and understandable.
- [ ] Confirm no secrets, API keys or full profile text are exposed in client-side logs.
- [ ] Run the code-quality checks after changes:

  ```bash
  npm run lint
  npm run typecheck
  npm run build
  ```

## Test run summary

| Date | Environment | Passed | Failed | Blocked | Tester / notes |
| --- | --- | ---: | ---: | ---: | --- |
| — | Local development | 0 | 0 | 0 | Not run yet |

### Defect reporting template

For each failure, capture:
1. Test ID.
2. Exact steps and input type (do not attach sensitive profile data).
3. Expected behavior.
4. Actual behavior and exact error text.
5. Browser and terminal output, with secrets and personal data redacted.

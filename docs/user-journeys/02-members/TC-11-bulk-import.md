# TC-11 — Bulk Member Import

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/members/import`. Accepts `.csv` or `.xlsx` (max 5MB, 1000 rows). Import flow: upload → preview → confirm.
>
> **Task**: Write a Playwright E2E test for **bulk member import** via CSV.
>
> **Steps to test**:
> 1. Login as admin
> 2. Create a test CSV file with 3 valid member rows and 1 invalid row (missing required field)
> 3. Upload CSV via `POST /api/v1/members/import` (multipart form data)
> 4. Assert response contains `{ valid_count: 3, invalid_count: 1, errors: [...] }`
> 5. Assert error details include row number, field name, and message
> 6. Confirm import via `POST /api/v1/members/import/{job_id}/confirm`
> 7. Assert 3 new members appear in member list
> 8. Assert duplicate detection: re-upload same CSV — existing members skipped
>
> **Expected result**: Valid rows imported, invalid rows reported with details, duplicates skipped.

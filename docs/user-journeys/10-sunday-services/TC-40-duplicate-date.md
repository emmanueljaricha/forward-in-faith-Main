# TC-40 — Duplicate Service Date (409 Conflict)

## Prompt for LLM

> **Context**: Braeside CMS. API: `POST /api/v1/sunday-services`. Unique constraint: one service per date per assembly.
>
> **Task**: Write a Playwright E2E test for **rejecting duplicate Sunday service dates**.
>
> **Steps to test**:
> 1. Login as admin
> 2. Record service for date "2026-03-15" → assert 201 success
> 3. Try to record ANOTHER service for the same date "2026-03-15" and same assembly
> 4. Assert 409 Conflict response
> 5. Assert error message indicates duplicate date
>
> **Expected result**: Second service for same date returns 409 Conflict. First record unaffected.

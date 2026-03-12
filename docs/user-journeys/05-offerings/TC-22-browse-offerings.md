# TC-22 — Browse Offerings

## Prompt for LLM

> **Context**: Braeside CMS. API: `GET /api/v1/offerings?from=&to=`.
>
> **Task**: Write a Playwright E2E test for **browsing offerings with date range filter**.
>
> **Steps to test**:
> 1. Login as admin, create 3 offerings via API on different dates (Jan, Feb, Mar)
> 2. GET offerings with `from=2026-02-01&to=2026-02-28` → assert only February offering returned
> 3. GET offerings with no filter → assert all 3 returned
> 4. Assert pagination works if > 15 offerings created
>
> **Expected result**: Offerings filtered by date range. Pagination functional.

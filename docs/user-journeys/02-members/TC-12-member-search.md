# TC-12 — Member Search and Filter

## Prompt for LLM

> **Context**: Braeside CMS. Base URL: `http://127.0.0.1:8000`. Member list page: `/members`. API: `GET /api/v1/members?search=...`.
>
> **Task**: Write a Playwright E2E test for **member search and filtering**.
>
> **Steps to test**:
> 1. Login as admin
> 2. Create 3 test members via API: "Alice Alpha", "Bob Beta", "Charlie Alpha"
> 3. Navigate to `/members`
> 4. Enter "Alpha" in the search box
> 5. Assert only "Alice Alpha" and "Charlie Alpha" are visible in results
> 6. Assert "Bob Beta" is NOT visible
> 7. Clear search, enter "bob@" (partial email)
> 8. Assert only "Bob Beta" appears
> 9. Test pagination: create 25+ members, assert pagination controls appear
>
> **Expected result**: Search filters by name/surname/email/cell with correct results. Pagination works.

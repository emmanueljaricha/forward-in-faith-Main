# TC-10 — Soft Delete and Restore Member

## Prompt for LLM

> **Context**: Braeside CMS. Base URL: `http://127.0.0.1:8000`. APIs: `DELETE /api/v1/members/{id}`, `POST /api/v1/members/{id}/restore`.
>
> **Task**: Write a Playwright E2E test for **soft deleting and restoring a member**.
>
> **Steps to test**:
> 1. Login as admin, create a test member via API
> 2. Navigate to `/members` — assert test member visible in list
> 3. Delete member via API: `DELETE /api/v1/members/{id}`
> 4. Refresh `/members` — assert test member NO LONGER visible
> 5. Restore member via API: `POST /api/v1/members/{id}/restore`
> 6. Refresh `/members` — assert test member is VISIBLE again
>
> **Expected result**: Soft delete hides from list; restore brings them back.

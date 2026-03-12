# TC-39 — Edit Sunday Service (7-Day Lock)

## Prompt for LLM

> **Context**: Braeside CMS. API: `PUT /api/v1/sunday-services/{id}`. Editable within 7 days of service date, locked after.
>
> **Task**: Write a Playwright E2E test for **editing a Sunday service with the 7-day lock rule**.
>
> **Steps to test**:
> 1. Login as admin, record a service dated today via API
> 2. Edit service (within 7 days): `PUT /api/v1/sunday-services/{id}` with updated attendance
> 3. Assert 200 success, attendance updated
> 4. Record a service dated 10 days ago (use API with backdated date)
> 5. Try to edit that old service → assert 403 "Record locked" error
>
> **Expected result**: Recent services editable. Services older than 7 days return 403.

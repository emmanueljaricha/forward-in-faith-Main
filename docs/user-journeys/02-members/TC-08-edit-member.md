# TC-08 — Edit Member

## Prompt for LLM

> **Context**: Braeside CMS. Base URL: `http://127.0.0.1:8000`. Admin: `admin` / `Password1!`. Edit page: `/members/{id}/edit`. API: `PUT /api/v1/members/{id}`.
>
> **Task**: Write a Playwright E2E test for **editing an existing member**.
>
> **Steps to test**:
> 1. Login as admin
> 2. Create a test member via API: `POST /api/v1/members`
> 3. Navigate to `/members/{id}/edit`
> 4. Assert form is pre-populated with existing member data
> 5. Change surname from "Doe" to "Smith"
> 6. Change email to "john.smith@test.com"
> 7. Submit the form
> 8. Assert success notification/redirect
> 9. Navigate to `/members/{id}` (profile page)
> 10. Assert updated surname "Smith" and email visible
>
> **Expected result**: Member details updated and reflected in profile view.
>
> **Edge cases**:
> - Optimistic locking: if another user edited the record, assert conflict error

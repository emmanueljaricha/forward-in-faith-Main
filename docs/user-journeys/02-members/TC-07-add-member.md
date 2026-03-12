# TC-07 — Add Member

## Prompt for LLM

> **Context**: Braeside CMS. Laravel 12 + React 18 SPA. Base URL: `http://127.0.0.1:8000`. Admin: `admin` / `Password1!`. Member form page: `/members/new`. API: `POST /api/v1/members`.
>
> **Task**: Write a Playwright E2E test for the **add member** journey.
>
> **Steps to test**:
> 1. Login as admin → navigate to `/members/new`
> 2. Assert MemberForm renders with fields: name, surname, email, cell, gender, DOB, cascading dropdowns (country → province → district → region → assembly), membership type, church title
> 3. Fill in all required fields with test data: `{ name: "John", surname: "Doe", email: "john.doe@test.com", cell: "+27712345678", gender: "Male", dob: "1990-01-15", membership_type: "Full Member" }`
> 4. Select geographic hierarchy via cascading dropdowns (wait for each level to load)
> 5. Check the POPIA consent checkbox
> 6. Submit the form
> 7. Assert success — redirect to member list or success notification
> 8. Navigate to `/members` and assert "John Doe" appears in the list
>
> **Expected result**: Member created, visible in member list.
>
> **Edge cases**:
> - Submit without consent checkbox → validation error
> - Submit without required fields → validation errors shown inline

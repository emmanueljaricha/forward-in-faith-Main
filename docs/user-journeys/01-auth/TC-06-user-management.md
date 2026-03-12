# TC-06 — User Management (Create, Disable, Enable)

## Prompt for LLM

> **Context**: Braeside CMS. Laravel 12 + React 18 SPA. Base URL: `http://127.0.0.1:8000`. Admin: `admin` / `Password1!`. User management page: `/admin/users`.
>
> **Task**: Write a Playwright E2E test for the **full user management lifecycle**.
>
> **Steps to test**:
> 1. Login as admin → navigate to `/admin/users`
> 2. Assert UserList page renders with data table
> 3. Create a new user via API: `POST /api/v1/users` with `{ firstname: "Test", surname: "User", username: "testuser", password: "Test1234!", access_level: "User", email: "test@braeside.org", active: true }`
> 4. Assert new user appears in the user list
> 5. Login as `testuser` / `Test1234!` — assert success, assert restricted access (non-admin)
> 6. Logout. Login as admin. Disable testuser: `PATCH /api/v1/users/{id}/disable`
> 7. Attempt login as `testuser` — assert 403 "Account disabled"
> 8. Re-enable: `PATCH /api/v1/users/{id}/enable`
> 9. Login as `testuser` — assert success again
> 10. **Teardown**: Delete test user
>
> **Expected result**: Full user lifecycle works: create → login → disable → blocked → enable → login again.
